import {closeSync, existsSync, lstatSync, openSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync} from 'node:fs';
import {basename, isAbsolute, relative, resolve, sep} from 'node:path';
import {digestContent, digestIdentity} from './content-identity.ts';
import {DATASET_GENERATION_BUNDLE_SCHEMA_VERSION, decodeDatasetExecutionLog} from './dataset-execution-log.ts';
import {LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION, withLocalExplorerWriter} from './local-explorer-snapshot.ts';

const HASH = /^[a-f\d]{64}$/;
const RETIRED_BUNDLE = /^[a-f\d]{64}\.retired$/;
const DAY = 86_400_000;
type Json = Record<string, unknown>;

export interface StoreRetentionOptions {
    projectRoot: string;
    spec?: string;
    explorer?: boolean;
    retainDays?: number;
    keepGenerations?: string[];
    /** Injectable clock for deterministic maintenance previews and tests. */
    now?: number;
}

export interface RetentionCandidate {
    kind: 'generation' | 'shard' | 'explorer-blob';
    path: string;
    bytes: number;
}

export interface StoreRetentionPlan {
    id: string;
    retainDays: number;
    retainedGenerations: string[];
    retainedExplorerSnapshots: string[];
    candidates: RetentionCandidate[];
    reclaimableBytes: number;
    /**
     * Generation execution logs that are missing, truncated or corrupt. The manifest alone governs
     * reachability, so a damaged diagnostic log neither blocks cleanup nor protects its bundle.
     */
    damagedExecutionLogs: string[];
}

function decodes(bytes: Buffer): boolean {
    try {
        decodeDatasetExecutionLog(bytes);
        return true;
    } catch {
        return false;
    }
}

function object(value: unknown, path: string): Json {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`Invalid object: ${path}.`);
    return value as Json;
}

function hash(value: unknown, path: string): string {
    if (typeof value !== 'string' || !HASH.test(value)) throw new Error(`Invalid content key: ${path}.`);
    return value;
}

function safePath(root: string, path: string): void {
    const local = relative(root, path);
    if (local === '..' || local.startsWith(`..${sep}`) || isAbsolute(local)) throw new Error(`Path leaves project: ${path}.`);
    let current = root;
    for (const part of ['', ...local.split(sep).filter(Boolean)]) {
        current = resolve(current, part);
        if (existsSync(current) && lstatSync(current).isSymbolicLink()) throw new Error(`Symbolic link is not a store path: ${current}.`);
    }
}

function paths(options: StoreRetentionOptions) {
    const root = resolve(options.projectRoot);
    if (relative(root, realpathSync(root)) !== '') throw new Error('Project root must not traverse symbolic links.');
    if (!options.spec && !options.explorer) throw new Error('Select a dataset spec or explorer storage.');
    if (options.spec && !/^[a-z0-9][a-z0-9_-]*$/.test(options.spec)) throw new Error('Invalid dataset spec.');
    const days = options.retainDays ?? 30;
    if (!Number.isInteger(days) || days < 1) throw new Error('retainDays must be a positive integer.');
    const now = options.now ?? Date.now();
    if (!Number.isFinite(now)) throw new Error('Invalid retention clock.');
    const store = options.spec ? resolve(root, 'out/.dataset-store', `dataset-${options.spec}`) : null;
    const pointer = options.spec ? resolve(root, 'out', `dataset-${options.spec}`, 'current.json') : null;
    const explorer = options.explorer ? resolve(root, 'temp/standards-explorer-preview') : null;
    for (const path of [store, pointer, explorer].filter((value): value is string => value !== null)) safePath(root, path);
    if (options.keepGenerations?.length && !store) throw new Error('Generation pins require a dataset spec.');
    return {root, store, pointer, explorer, days, cutoff: now - days * DAY};
}

/** Fail closed on unknown entries, symlinks, corrupt references, and active writers. No files are created. */
function buildPlan(options: StoreRetentionOptions, locked: boolean): StoreRetentionPlan {
    const {root, store, pointer, explorer, days, cutoff} = paths(options);
    const inventory: unknown[] = [];
    const candidates: RetentionCandidate[] = [];
    const retainedGenerations: string[] = [];
    const retainedExplorerSnapshots: string[] = [];
    const damagedExecutionLogs: string[] = [];
    const inspect = (path: string) => {
        safePath(root, path);
        const stat = lstatSync(path);
        if (!stat.isFile() && !stat.isDirectory()) throw new Error(`Unsupported store entry: ${path}.`);
        inventory.push([relative(root, path), stat.isDirectory() ? 0 : stat.size,
            path === store || path === explorer ? 0 : stat.mtimeMs, stat.isDirectory()]);
        return stat;
    };
    const children = (path: string): string[] => {
        if (!inspect(path).isDirectory()) throw new Error(`Expected store directory: ${path}.`);
        return readdirSync(path).sort().map(name => resolve(path, name));
    };
    const read = (path: string): Json => {
        if (!inspect(path).isFile()) throw new Error(`Expected manifest file: ${path}.`);
        const bytes = readFileSync(path);
        inventory.push([relative(root, path), digestContent(bytes).sha256]);
        return object(JSON.parse(bytes.toString('utf-8')), path);
    };
    const tree = (path: string): {bytes: number; newest: number; files: string[]} => {
        const stat = inspect(path);
        if (stat.isFile()) return {bytes: stat.size, newest: stat.mtimeMs, files: [path]};
        const parts = readdirSync(path).sort().map(name => tree(resolve(path, name)));
        return {bytes: parts.reduce((sum, item) => sum + item.bytes, 0),
            newest: Math.max(stat.mtimeMs, ...parts.map(item => item.newest)), files: parts.flatMap(item => item.files)};
    };
    const candidate = (kind: RetentionCandidate['kind'], path: string, bytes: number) =>
        candidates.push({kind, path: relative(root, path).replaceAll('\\', '/'), bytes});
    const checkRoot = (path: string, allowed: (name: string) => boolean) => {
        for (const child of children(path)) {
            const name = basename(child);
            if (name === 'writer.lock' && locked) continue;
            if (name === 'writer.lock') throw new Error(`Another writer holds ${child}.`);
            if (!allowed(name)) throw new Error(`Unknown store entry; inspect it before cleanup: ${child}.`);
        }
    };

    if (store && pointer) {
        checkRoot(store, name => name === 'generations' || name === 'shards');
        const current = read(pointer);
        if (current.schema_version !== 1 || current.complete !== true) throw new Error('Unsupported or incomplete dataset pointer.');
        const currentId = hash(current.generation_id, pointer);
        const bundleFiles = (directory: string) => {
            const files = children(directory);
            if (files.some(file => !['manifest.json', 'execution.json'].includes(basename(file)) || !inspect(file).isFile())) {
                throw new Error(`Unknown files in dataset generation bundle: ${directory}.`);
            }
            return files;
        };
        const generations = children(resolve(store, 'generations')).flatMap(path => {
            const name = basename(path);
            if (RETIRED_BUNDLE.test(name)) {
                // A bundle removed from the live namespace may have been partly
                // deleted before an earlier cleanup stopped.
                candidate('generation', path, bundleFiles(path).reduce((sum, file) => sum + lstatSync(file).size, 0));
                return [];
            }
            const bundled = HASH.test(name);
            if (!bundled && !/^[a-f\d]{64}\.json$/.test(name)) throw new Error(`Unknown generation entry: ${path}.`);
            const manifestPath = bundled ? resolve(path, 'manifest.json') : path;
            const sidecar = bundled ? resolve(path, 'execution.json') : null;
            if (bundled && !bundleFiles(path).some(file => basename(file) === 'manifest.json')) {
                throw new Error(`Incomplete dataset generation bundle: ${path}.`);
            }
            return [{id: basename(path, '.json'), path, manifestPath, sidecar, stat: inspect(manifestPath)}];
        }).sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs || a.id.localeCompare(b.id));
        const keep = new Set([currentId, ...generations.slice(0, 2).map(item => item.id), ...(options.keepGenerations ?? [])]);
        for (const id of keep) {
            hash(id, 'generation pin');
            if (!generations.some(item => item.id === id)) throw new Error(`Retained generation is missing: ${id}.`);
        }
        const referenced = new Set<string>();
        for (const generation of generations) {
            // Process one large build manifest at a time; historical stores may contain gigabytes of them.
            const data = read(generation.manifestPath);
            const schema = generation.sidecar ? DATASET_GENERATION_BUNDLE_SCHEMA_VERSION : 1;
            if (data.schema_version !== schema || data.complete !== true || data.generation_id !== generation.id) {
                throw new Error(`Invalid generation manifest: ${generation.path}.`);
            }
            const {generation_id: _id, ...core} = data;
            if (digestIdentity(core) !== generation.id) throw new Error(`Generation identity is corrupt: ${generation.id}.`);
            const refs = Object.values(object(data.shards, generation.path)).map(value =>
                hash(object(value, generation.path).key, generation.path));
            let executionBytes = 0;
            if (generation.sidecar) {
                const execution = object(data.execution, generation.manifestPath);
                const expected = hash(execution.sha256, generation.manifestPath);
                const bytes = existsSync(generation.sidecar) ? readFileSync(generation.sidecar) : null;
                const digest = bytes ? digestContent(bytes) : null;
                const intact = bytes !== null && digest!.sha256 === expected && digest!.bytes === execution.bytes
                    && decodes(bytes);
                const path = relative(root, generation.sidecar);
                inventory.push([path, digest?.sha256 ?? null]);
                if (!intact) damagedExecutionLogs.push(path.replaceAll('\\', '/'));
                executionBytes = digest?.bytes ?? 0;
            }
            if (generation.id === currentId) {
                const digest = digestContent(readFileSync(generation.manifestPath));
                if (digest.sha256 !== current.generation_sha256 || digest.bytes !== current.generation_bytes) {
                    throw new Error('Current generation does not match its pointer.');
                }
            }
            if (keep.has(generation.id) || generation.stat.mtimeMs >= cutoff) {
                retainedGenerations.push(generation.id);
                refs.forEach(key => referenced.add(key));
            } else candidate('generation', generation.path, generation.stat.size + executionBytes);
        }
        const seen = new Set<string>();
        for (const directory of children(resolve(store, 'shards'))) {
            const key = hash(basename(directory), directory);
            const contents = tree(directory);
            const manifestPath = resolve(directory, 'manifest.json');
            const data = read(manifestPath);
            if (data.schema_version !== 1 || data.complete !== true || data.key !== key || !Array.isArray(data.rows)
                || data.row_count !== data.rows.length) throw new Error(`Invalid shard manifest: ${directory}.`);
            if (digestIdentity({split: data.split, generator: data.generator, view: data.view, rows: data.rows, files: data.files}) !== key) {
                throw new Error(`Shard manifest identity is corrupt: ${directory}.`);
            }
            const files = Object.values(object(data.files, directory)).map(value => {
                const file = object(value, directory);
                if (typeof file.name !== 'string' || !file.name || ['.', '..'].includes(file.name)
                    || basename(file.name) !== file.name || /[\\/:]/.test(file.name)) {
                    throw new Error(`Invalid shard file name: ${directory}.`);
                }
                return resolve(directory, file.name);
            });
            const known = new Set([manifestPath, ...files]);
            if (contents.files.some(file => !known.has(file)) || files.some(file => !existsSync(file) || !lstatSync(file).isFile())) {
                throw new Error(`Unknown or missing files in shard: ${directory}.`);
            }
            seen.add(key);
            if (!referenced.has(key) && contents.newest < cutoff) candidate('shard', directory, contents.bytes);
        }
        for (const key of referenced) if (!seen.has(key)) throw new Error(`Retained shard is missing: ${key}.`);
    }

    if (explorer) {
        const reachable = new Set<string>();
        checkRoot(explorer, name => name === '.assets' || /^\d{4}-\d{2}-\d{2}T[\d-]+Z-[a-f\d]{8}$/.test(name));
        for (const directory of children(explorer).filter(path => !['.assets', 'writer.lock'].includes(basename(path)))) {
            const info = read(resolve(directory, 'snapshot.json'));
            if (![1, 2, LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION].includes(info.schema_version as number)
                || info.snapshot_id !== basename(directory)
                || typeof info.asset_count !== 'number') throw new Error(`Invalid explorer snapshot: ${directory}.`);
            // Preserve every existing snapshot, including legacy v1 copies; snapshot pruning is a separate existing policy.
            retainedExplorerSnapshots.push(basename(directory));
            const contents = tree(directory);
            const local = resolve(directory, 'dataset/local');
            const files = contents.files.filter(path => path.startsWith(local + sep));
            if (files.length !== info.asset_count) throw new Error(`Incomplete explorer snapshot: ${directory}.`);
            for (const file of files) {
                const key = digestContent(readFileSync(file)).sha256;
                reachable.add(key);
                inventory.push([relative(root, file), key]);
            }
        }
        const pool = resolve(explorer, '.assets');
        if (existsSync(pool)) for (const file of children(pool)) {
            const key = hash(basename(file), file);
            const stat = inspect(file);
            if (!stat.isFile()) throw new Error(`Invalid explorer blob: ${file}.`);
            if (digestContent(readFileSync(file)).sha256 !== key) throw new Error(`Corrupt explorer blob: ${file}.`);
            if (!reachable.has(key) && stat.mtimeMs < cutoff) candidate('explorer-blob', file, stat.size);
        }
    }
    candidates.sort((a, b) => a.path.localeCompare(b.path));
    retainedGenerations.sort();
    retainedExplorerSnapshots.sort();
    damagedExecutionLogs.sort();
    const id = digestIdentity({root, days, retainedGenerations, retainedExplorerSnapshots, candidates, inventory,
        damagedExecutionLogs});
    return {id, retainDays: days, retainedGenerations, retainedExplorerSnapshots, candidates,
        reclaimableBytes: candidates.reduce((sum, item) => sum + item.bytes, 0), damagedExecutionLogs};
}

export const planStoreRetention = (options: StoreRetentionOptions): StoreRetentionPlan => buildPlan(options, false);

/** Apply only during offline maintenance: writer locks cannot identify long-running snapshot readers. */
export function applyStoreRetention(options: StoreRetentionOptions, expectedPlanId: string, offline: boolean): StoreRetentionPlan {
    if (!offline) throw new Error('Stop readers or pin their generations, then explicitly acknowledge offline maintenance.');
    hash(expectedPlanId, 'retention plan');
    const {root, store, explorer} = paths(options);
    // Validate before creating locks; a dry run or invalid root must not initialize a store.
    if ((store && !existsSync(store)) || (explorer && !existsSync(explorer))) throw new Error('Selected store does not exist.');
    const apply = () => {
        const plan = buildPlan(options, true);
        if (plan.id !== expectedPlanId) throw new Error('Storage changed since the preview; generate and review a new plan.');
        // Retire old manifests before their unreferenced shards; interrupted cleanup remains resumable.
        for (const kind of ['generation', 'shard', 'explorer-blob'] as const) {
            const items = plan.candidates.filter(candidate => candidate.kind === kind);
            // Clear prior retired bundles before a later retry can retire the
            // same immutable generation again.
            if (kind === 'generation') items.sort((a, b) =>
                Number(RETIRED_BUNDLE.test(basename(b.path))) - Number(RETIRED_BUNDLE.test(basename(a.path))));
            for (const item of items) {
                const path = resolve(root, item.path);
                safePath(root, path);
                if (kind === 'generation' && HASH.test(basename(path))) {
                    const retired = `${path}.retired`;
                    safePath(root, retired);
                    renameSync(path, retired);
                    rmSync(retired, {recursive: true});
                } else rmSync(path, {recursive: kind === 'shard' || RETIRED_BUNDLE.test(basename(path))});
            }
        }
        return plan;
    };
    const withExplorer = () => explorer ? withLocalExplorerWriter(explorer, apply) : apply();
    if (!store) return withExplorer();
    const lockPath = resolve(store, 'writer.lock');
    let lock: number;
    try { lock = openSync(lockPath, 'wx'); }
    catch { throw new Error(`Another dataset writer holds ${lockPath}.`); }
    try { return withExplorer(); }
    finally { closeSync(lock); rmSync(lockPath); }
}
