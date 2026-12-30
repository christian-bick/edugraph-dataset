import {lstatSync, readFileSync, readdirSync, realpathSync, unlinkSync} from 'node:fs';
import {basename, isAbsolute, relative, resolve, sep} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {digestContent, digestFile, digestIdentity} from './content-identity.ts';
import {readDrawLock} from './evidence-draw-lock.ts';
import {checkManifest, type EvidenceManifest} from './evidence-manifest.ts';
import {
    activeProjectPin, assertEvidencePin, drawLockPath, evidenceRoot, imageReferences, releasePinPath, withEvidenceWriter
} from './evidence-store.ts';
import {LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION, withLocalExplorerWriter} from './local-explorer-snapshot.ts';

const HASH = /^[a-f\d]{64}$/;
const DAY = 86_400_000;

export interface StoreRetentionOptions {
    projectRoot: string;
    shared?: boolean;
    explorer?: boolean;
    retainDays?: number;
    keepPins?: string[];
    /** Injectable clock for deterministic maintenance previews and tests. */
    now?: number;
}

export interface RetentionCandidate {
    kind: 'manifest' | 'image' | 'explorer-blob';
    path: string;
    bytes: number;
}

export interface StoreRetentionPlan {
    id: string;
    retainDays: number;
    retainedPins: string[];
    retainedExplorerSnapshots: string[];
    candidates: RetentionCandidate[];
    reclaimableBytes: number;
}

function hash(value: string, path: string): string {
    if (!HASH.test(value)) throw new Error(`Invalid content key: ${path}.`);
    return value;
}

function safePath(root: string, path: string): void {
    const local = relative(root, path);
    if (local === '..' || local.startsWith(`..${sep}`) || isAbsolute(local)) throw new Error(`Path leaves project: ${path}.`);
    let current = root;
    for (const part of local.split(sep)) {
        current = resolve(current, part);
        if (lstatSync(current, {throwIfNoEntry: false})?.isSymbolicLink()) {
            throw new Error(`Symbolic link is not a store path: ${current}.`);
        }
    }
}

function paths(options: StoreRetentionOptions) {
    const root = resolve(options.projectRoot);
    if (relative(root, realpathSync(root)) !== '') throw new Error('Project root must not traverse symbolic links.');
    if (!options.shared && !options.explorer) throw new Error('Select --shared or --explorer storage.');
    const days = options.retainDays ?? 30;
    if (!Number.isSafeInteger(days) || days < 1) throw new Error('retainDays must be a positive integer.');
    const now = options.now ?? Date.now();
    if (!Number.isFinite(now)) throw new Error('Invalid retention clock.');
    const store = options.shared ? evidenceRoot(root) : null;
    const explorer = options.explorer ? resolve(root, 'temp/standards-explorer-preview') : null;
    for (const path of [store, explorer]) {
        if (!path) continue;
        safePath(root, path);
        if (!lstatSync(path, {throwIfNoEntry: false})?.isDirectory()) throw new Error(`Selected store does not exist: ${path}.`);
    }
    const pins = [...new Set(options.keepPins ?? [])].sort();
    if (pins.length && !store) throw new Error('Explicit pins require --shared.');
    for (const pin of pins) hash(pin, 'retention pin');
    return {root, store, explorer, days, pins, cutoff: now - days * DAY};
}

/** Visit only named files in ordinary directories. Digest mutable inputs as well as immutable objects. */
function scan(options: ReturnType<typeof paths>, locked: boolean) {
    const {root, store, explorer} = options;
    const inventory: unknown[] = [];
    const candidates: RetentionCandidate[] = [];
    const inspect = (path: string) => {
        safePath(root, path);
        const stat = lstatSync(path);
        if (!stat.isFile() && !stat.isDirectory()) throw new Error(`Unsupported store entry: ${path}.`);
        // Taking writer.lock during apply changes the root timestamp, never the objects below it.
        inventory.push([relative(root, path), stat.isDirectory() ? 0 : stat.size,
            path === store || path === explorer ? 0 : stat.mtimeMs, stat.isDirectory()]);
        return stat;
    };
    const file = (path: string) => {
        const stat = inspect(path);
        if (!stat.isFile()) throw new Error(`Expected store file: ${path}.`);
        return stat;
    };
    const children = (path: string): string[] => {
        if (!inspect(path).isDirectory()) throw new Error(`Expected store directory: ${path}.`);
        return readdirSync(path).sort().map(name => resolve(path, name));
    };
    const contents = (path: string, allowed: (name: string) => boolean) => children(path).filter(child => {
        const name = basename(child);
        if (name === 'writer.lock' && locked) return false;
        if (name === 'writer.lock' || name.startsWith('render-')) throw new Error(`Another writer holds ${child}.`);
        if (!allowed(name)) throw new Error(`Unknown store entry; inspect it before cleanup: ${child}.`);
        return true;
    });
    const read = (path: string) => {
        file(path);
        const bytes = readFileSync(path);
        const digest = digestContent(bytes).sha256;
        inventory.push([relative(root, path), digest]);
        return {value: JSON.parse(bytes.toString('utf-8')), digest};
    };
    const candidate = (kind: RetentionCandidate['kind'], path: string, bytes: number) =>
        candidates.push({kind, path: relative(root, path).replaceAll('\\', '/'), bytes});
    return {inspect, file, children, contents, read, candidate, candidates, inventory};
}

type Scan = ReturnType<typeof scan>;

/** Check every historical manifest, including retirement candidates, before planning any unlinks. */
function scanEvidence(store: string, {root, pins, cutoff}: ReturnType<typeof paths>, scan: Scan) {
    scan.contents(store, name => ['manifests', 'images', 'current.json'].includes(name));
    const {value: pointer} = scan.read(resolve(store, 'current.json'));
    const active = activeProjectPin(root);
    if (pointer.id !== active || Object.keys(pointer).length !== 2) throw new Error('Invalid or changed evidence pointer.');
    scan.file(releasePinPath(root));
    scan.file(drawLockPath(root));
    const release = readDrawLock(root);
    if (!release || !Array.isArray(release.lock.draws)) throw new Error('Missing draw references for release pin.');
    scan.inventory.push([release.pin, digestIdentity(release.lock)]);

    const manifests = scan.children(resolve(store, 'manifests')).map(path => {
        if (!/^[a-f\d]{64}\.json$/.test(basename(path))) throw new Error(`Unknown manifest entry: ${path}.`);
        return {path, id: basename(path, '.json'), stat: scan.file(path)};
    }).sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs || a.id.localeCompare(b.id));
    const keep = new Set([active, release.pin, ...pins, ...manifests.slice(0, 2).map(item => item.id)]);
    for (const pin of keep) {
        if (!manifests.some(item => item.id === pin)) throw new Error(`Retained manifest is missing: ${pin}.`);
    }

    // Validate each distinct image once, including unreferenced blobs and both modes of shared draws.
    const images = new Map<string, {path: string; bytes: number; recent: boolean}>();
    for (const path of scan.children(resolve(store, 'images'))) {
        if (!/^[a-f\d]{64}\.png$/.test(basename(path))) throw new Error(`Unknown image entry: ${path}.`);
        const id = basename(path, '.png');
        const stat = scan.file(path);
        if (digestFile(path).sha256 !== id) throw new Error(`Corrupt shared image: ${path}.`);
        images.set(id, {path, bytes: stat.size, recent: stat.mtimeMs >= cutoff});
    }
    const reachable = new Set<string>();
    for (const {id, path, stat} of manifests) {
        if (stat.mtimeMs >= cutoff) keep.add(id);
        const {value, digest} = scan.read(path);
        if (digest !== id) throw new Error(`Corrupt shared manifest: ${id}.`);
        const manifest: EvidenceManifest = value;
        checkManifest(manifest);
        for (const {bindings, consumers} of manifest.paths) {
            if (!bindings.length || bindings.some(({index}) => !Number.isSafeInteger(index) || !manifest.samples[index])
                || !consumers.length || consumers.some(({spec}) => !manifest.specs.includes(spec))) {
                throw new Error(`Unknown evidence reference in manifest: ${id}.`);
            }
        }
        const references = imageReferences(manifest);
        if (id === release.pin && !isDeepStrictEqual(references, release.lock.draws.map(draw => draw.image))) {
            throw new Error('Release image references differ from the committed draw lock.');
        }
        for (const {sha256, bytes} of references) {
            if (images.get(sha256)?.bytes !== bytes) throw new Error(`Missing or invalid image ${sha256} for manifest ${id}.`);
            if (keep.has(id)) reachable.add(sha256);
        }
        if (!keep.has(id)) scan.candidate('manifest', path, stat.size);
    }
    for (const [id, image] of images) {
        if (!reachable.has(id) && !image.recent) scan.candidate('image', image.path, image.bytes);
    }
    assertEvidencePin(store, active);
    return [...keep].sort();
}

/** Explorer blobs belong to the snapshots themselves, independent of which evidence pin is active. */
function scanExplorer(explorer: string, cutoff: number, scan: Scan) {
    const reachable = new Set<string>();
    const snapshots: string[] = [];
    function collect(path: string, local: string): number {
        if (scan.inspect(path).isDirectory()) {
            return readdirSync(path).sort().reduce((count, name) => count + collect(resolve(path, name), local), 0);
        }
        if (!path.startsWith(local + sep)) return 0;
        const key = digestFile(path).sha256;
        reachable.add(key);
        scan.inventory.push([path, key]);
        return 1;
    }
    const pool = resolve(explorer, '.assets');
    const entries = scan.contents(explorer, name => name === '.assets' || /^\d{4}-\d{2}-\d{2}T[\d-]+Z-[a-f\d]{8}$/.test(name));
    for (const directory of entries) {
        if (directory === pool) continue;
        const {value: info} = scan.read(resolve(directory, 'snapshot.json'));
        if (![1, 2, LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION].includes(info?.schema_version)
            || info.snapshot_id !== basename(directory)
            || !Number.isSafeInteger(info.asset_count)) throw new Error(`Invalid explorer snapshot: ${directory}.`);
        snapshots.push(basename(directory));
        if (collect(directory, resolve(directory, 'dataset/local')) !== info.asset_count) {
            throw new Error(`Incomplete explorer snapshot: ${directory}.`);
        }
    }
    if (entries.includes(pool)) for (const file of scan.children(pool)) {
        const key = hash(basename(file), file);
        const stat = scan.file(file);
        if (digestFile(file).sha256 !== key) throw new Error(`Corrupt explorer blob: ${file}.`);
        if (!reachable.has(key) && stat.mtimeMs < cutoff) scan.candidate('explorer-blob', file, stat.size);
    }
    return snapshots;
}

function buildPlan(options: StoreRetentionOptions, locked: boolean): StoreRetentionPlan {
    const selected = paths(options);
    const {root, store, explorer, days, pins, cutoff} = selected;
    const inspection = scan(selected, locked);
    const retainedPins = store ? scanEvidence(store, selected, inspection) : [];
    const retainedExplorerSnapshots = explorer ? scanExplorer(explorer, cutoff, inspection) : [];
    // A read-only preview cannot take locks. Reject a writer that started during the scan as well.
    if (!locked) for (const path of [store, explorer]) {
        if (path && readdirSync(path).some(name => name === 'writer.lock' || name.startsWith('render-'))) {
            throw new Error(`Another writer started during the retention preview: ${path}.`);
        }
    }
    const {inventory, candidates} = inspection;
    candidates.sort((a, b) => a.path.localeCompare(b.path));
    const id = digestIdentity({root, store, explorer, days, pins, retainedPins, retainedExplorerSnapshots, candidates, inventory});
    return {id, retainDays: days, retainedPins, retainedExplorerSnapshots, candidates,
        reclaimableBytes: candidates.reduce((sum, item) => sum + item.bytes, 0)};
}

/** Read-only. No locks, temporary files, or directory initialization. */
export const planStoreRetention = (options: StoreRetentionOptions): StoreRetentionPlan => buildPlan(options, false);

/** Stop readers or explicitly pin their snapshots. No new stage can register during this locked recheck. */
export function applyStoreRetention(options: StoreRetentionOptions, expectedPlanId: string, offline: boolean): StoreRetentionPlan {
    if (!offline) throw new Error('Stop readers or pin their evidence, then explicitly acknowledge offline maintenance.');
    hash(expectedPlanId, 'retention plan');
    const {root, store, explorer} = paths(options);
    const apply = () => {
        const plan = buildPlan(options, true);
        if (plan.id !== expectedPlanId) throw new Error('Storage changed since the preview; generate and review a new plan.');
        // Interrupted cleanup can only leave extra orphan files. No directory is ever removed.
        for (const kind of ['manifest', 'image', 'explorer-blob'] as const) {
            for (const item of plan.candidates) {
                if (item.kind !== kind) continue;
                const path = resolve(root, item.path);
                safePath(root, path);
                unlinkSync(path);
            }
        }
        return plan;
    };
    // Match the acquisition order in local explorer publication.
    const withStore = () => store ? withEvidenceWriter(store, activeProjectPin(root), apply) : apply();
    return explorer ? withLocalExplorerWriter(explorer, withStore) : withStore();
}
