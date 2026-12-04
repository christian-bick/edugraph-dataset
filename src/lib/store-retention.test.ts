import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync} from 'node:fs';
import {basename, resolve} from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
import {digestContent, digestIdentity} from './content-identity.ts';
import {encodeDatasetExecutionLog} from './dataset-execution-log.ts';
import {publishLocalExplorerSnapshot, withLocalExplorerWriter} from './local-explorer-snapshot.ts';
import {applyStoreRetention, planStoreRetention, type StoreRetentionOptions} from './store-retention.ts';

const roots: string[] = [];
const now = Date.UTC(2026, 11, 2);
const old = now - 60 * 86_400_000;
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

function stamp(path: string, time: number) {
    if (statSync(path).isDirectory()) for (const name of readdirSync(path)) stamp(resolve(path, name), time);
    utimesSync(path, new Date(time), new Date(time));
}

function fixture(bundledNames: string[] = []) {
    mkdirSync('temp', {recursive: true});
    const root = mkdtempSync(resolve('temp/store-retention-'));
    roots.push(root);
    const store = resolve(root, 'out/.dataset-store/dataset-test');
    const generations = resolve(store, 'generations');
    const shards = resolve(store, 'shards');
    const dataset = resolve(root, 'out/dataset-test');
    for (const dir of [generations, shards, dataset]) mkdirSync(dir, {recursive: true});
    const shard = (value: string) => {
        const content = Buffer.from(value);
        const file = {name: 'sample.png', ...digestContent(content)};
        const data = {split: 'train', generator: 'generator', view: 'view', rows: [{sample_key: value}], files: {[value]: file}};
        const key = digestIdentity(data);
        const directory = resolve(shards, key);
        mkdirSync(directory);
        writeFileSync(resolve(directory, file.name), content);
        writeFileSync(resolve(directory, 'manifest.json'), json({schema_version: 1, complete: true, key, row_count: 1, ...data}));
        stamp(directory, old);
        return {key, split: 'train', generator: 'generator', view: 'view', row_count: 1};
    };
    const shared = shard('shared');
    const generation = (name: string, time: number) => {
        const unique = shard(name);
        const bundled = bundledNames.includes(name);
        const execution = json(encodeDatasetExecutionLog({
            clean: true, changed_roots: [], removed_nodes: [], affected_nodes: [], rebuild_nodes: [],
            reuse_nodes: [], schedule: [], causes: {},
            work: {current_nodes: 0, previous_nodes: 0, indexed_edges: 0, closure_edge_visits: 0, schedule_edge_visits: 0}
        }));
        const core = {schema_version: bundled ? 2 : 1, complete: true, shards: {shared, unique}, build_manifest: {name},
            ...(bundled ? {execution: digestContent(execution)} : {})};
        const id = digestIdentity(core);
        const content = json({...core, generation_id: id});
        const path = resolve(generations, bundled ? id : `${id}.json`);
        if (bundled) {
            mkdirSync(path);
            writeFileSync(resolve(path, 'manifest.json'), content);
            writeFileSync(resolve(path, 'execution.json'), execution);
        } else writeFileSync(path, content);
        stamp(path, time);
        return {id, path, content, unique, execution};
    };
    const retired = generation('retired', old);
    const pinned = generation('pinned', old + 1_000);
    const recent = generation('recent', now - 86_400_000);
    const current = generation('current', now);
    const pointer = resolve(dataset, 'current.json');
    writeFileSync(pointer, json({schema_version: 1, complete: true, generation_id: current.id,
        generation_sha256: digestContent(current.content).sha256, generation_bytes: Buffer.byteLength(current.content)}));
    const options: StoreRetentionOptions = {projectRoot: root, spec: 'test', now, keepGenerations: [pinned.id]};
    return {root, store, generations, shards, pointer, shared, retired, pinned, recent, current, options};
}

afterEach(() => {
    for (const root of roots.splice(0)) {
        if (!root.startsWith(resolve('temp') + '\\') && !root.startsWith(resolve('temp') + '/')) throw new Error('Unsafe fixture root.');
        rmSync(root, {recursive: true, force: true});
    }
});

describe('immutable store retention', () => {
    it('previews without writes and applies only unreachable old artifacts while retaining shared shards', () => {
        const f = fixture();
        const before = readFileSync(f.pointer);
        const plan = planStoreRetention(f.options);
        expect(plan.candidates.map(item => item.kind)).toEqual(['generation', 'shard']);
        expect(plan.retainedGenerations).toEqual([f.pinned.id, f.recent.id, f.current.id].sort());
        expect(existsSync(f.retired.path)).toBe(true);
        expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
        expect(planStoreRetention(f.options).id).toBe(plan.id);
        expect(() => applyStoreRetention(f.options, plan.id, false)).toThrow('offline maintenance');
        applyStoreRetention(f.options, plan.id, true);
        expect(existsSync(f.retired.path)).toBe(false);
        expect(existsSync(resolve(f.shards, f.retired.unique.key))).toBe(false);
        for (const key of [f.shared.key, f.pinned.unique.key, f.current.unique.key, f.recent.unique.key]) {
            expect(existsSync(resolve(f.shards, key))).toBe(true);
        }
        expect(readFileSync(f.pointer)).toEqual(before);
        expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
        expect(planStoreRetention(f.options).candidates).toEqual([]);
    });

    it('retains existing flat generations and retires a manifest and execution log as one bundle', () => {
        const f = fixture(['retired', 'current']);
        const plan = planStoreRetention(f.options);
        expect(plan.retainedGenerations).toEqual([f.pinned.id, f.recent.id, f.current.id].sort());
        expect(plan.candidates[0]).toEqual({kind: 'generation',
            path: `out/.dataset-store/dataset-test/generations/${f.retired.id}`,
            bytes: Buffer.byteLength(f.retired.content) + Buffer.byteLength(f.retired.execution)});
        applyStoreRetention(f.options, plan.id, true);
        expect(existsSync(f.retired.path)).toBe(false);
        expect(existsSync(resolve(f.retired.path + '.retired', 'execution.json'))).toBe(false);
        expect(existsSync(resolve(f.current.path, 'execution.json'))).toBe(true);
        expect(existsSync(f.pinned.path)).toBe(true);
        expect(planStoreRetention(f.options).candidates).toEqual([]);
    });

    it('resumes cleanup if a retired bundle was only partly deleted', () => {
        const f = fixture(['retired']);
        const retired = `${f.retired.path}.retired`;
        renameSync(f.retired.path, retired);
        rmSync(resolve(retired, 'manifest.json'));
        const plan = planStoreRetention(f.options);
        expect(plan.candidates[0]).toEqual({kind: 'generation',
            path: `out/.dataset-store/dataset-test/generations/${f.retired.id}.retired`,
            bytes: Buffer.byteLength(f.retired.execution)});
        applyStoreRetention(f.options, plan.id, true);
        expect(existsSync(retired)).toBe(false);
        expect(existsSync(resolve(f.shards, f.retired.unique.key))).toBe(false);
    });

    it('clears a leftover retired copy before retiring a re-created bundle of the same id', () => {
        // An interrupted cleanup leaves <id>.retired; an identical later build re-creates <id>.
        // Path order lists <id> first, so retiring it would collide with the leftover copy.
        const f = fixture(['retired']);
        const retired = `${f.retired.path}.retired`;
        mkdirSync(retired);
        writeFileSync(resolve(retired, 'execution.json'), f.retired.execution);
        const plan = planStoreRetention(f.options);
        expect(plan.candidates.filter(item => item.kind === 'generation').map(item => item.path)).toEqual([
            `out/.dataset-store/dataset-test/generations/${f.retired.id}`,
            `out/.dataset-store/dataset-test/generations/${f.retired.id}.retired`
        ]);
        applyStoreRetention(f.options, plan.id, true);
        expect(existsSync(f.retired.path)).toBe(false);
        expect(existsSync(retired)).toBe(false);
        for (const kept of [f.pinned, f.recent, f.current]) expect(existsSync(kept.path)).toBe(true);
        expect(planStoreRetention(f.options).candidates).toEqual([]);
    });

    it('reports damaged execution logs without letting them block or protect cleanup', () => {
        const f = fixture(['retired', 'current']);
        const relativeLog = (path: string) => `out/.dataset-store/dataset-test/generations/${basename(path)}/execution.json`;
        const path = resolve(f.retired.path, 'execution.json');
        writeFileSync(path, f.retired.execution.replace('true', 'null'));
        expect(planStoreRetention(f.options).damagedExecutionLogs).toEqual([relativeLog(f.retired.path)]);
        rmSync(path);
        rmSync(resolve(f.current.path, 'execution.json'));
        const plan = planStoreRetention(f.options);
        expect(plan.damagedExecutionLogs).toEqual([relativeLog(f.retired.path), relativeLog(f.current.path)].sort());
        expect(plan.retainedGenerations).toContain(f.current.id);
        expect(plan.candidates[0]).toEqual({kind: 'generation',
            path: `out/.dataset-store/dataset-test/generations/${f.retired.id}`, bytes: Buffer.byteLength(f.retired.content)});
        applyStoreRetention(f.options, plan.id, true);
        expect(existsSync(f.retired.path)).toBe(false);
        expect(existsSync(resolve(f.shards, f.current.unique.key))).toBe(true);
        expect(planStoreRetention(f.options).damagedExecutionLogs).toEqual([relativeLog(f.current.path)]);
    });

    it('fails closed on a bundle without its manifest and on unknown files in a generation bundle', () => {
        const f = fixture(['retired']);
        writeFileSync(resolve(f.retired.path, 'unrecognized.json'), '{}');
        expect(() => planStoreRetention(f.options)).toThrow('Unknown files in dataset generation bundle');
        rmSync(resolve(f.retired.path, 'unrecognized.json'));
        rmSync(resolve(f.retired.path, 'manifest.json'));
        expect(() => planStoreRetention(f.options)).toThrow('Incomplete dataset generation bundle');
    });

    it('retains the two newest generations even outside the age window, and protects young orphan shards', () => {
        const f = fixture();
        stamp(f.recent.path, old + 2_000);
        stamp(f.current.path, old + 3_000);
        stamp(resolve(f.shards, f.retired.unique.key), now);
        const plan = planStoreRetention({...f.options, keepGenerations: []});
        expect(plan.retainedGenerations).toEqual([f.recent.id, f.current.id].sort());
        expect(plan.candidates.filter(item => item.kind === 'shard').map(item => item.path))
            .toEqual([`out/.dataset-store/dataset-test/shards/${f.pinned.unique.key}`]);
    });

    it('rejects stale previews and releases locks without deleting any candidate', () => {
        const f = fixture();
        const plan = planStoreRetention(f.options);
        stamp(resolve(f.shards, f.retired.unique.key, 'sample.png'), old + 9_000);
        expect(() => applyStoreRetention(f.options, plan.id, true)).toThrow('Storage changed');
        expect(existsSync(f.retired.path)).toBe(true);
        expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
    });

    it('rejects active dataset writers in preview and apply', () => {
        const f = fixture();
        const plan = planStoreRetention(f.options);
        writeFileSync(resolve(f.store, 'writer.lock'), 'busy');
        expect(() => planStoreRetention(f.options)).toThrow('Another writer');
        expect(() => applyStoreRetention(f.options, plan.id, true)).toThrow('Another dataset writer');
        expect(readFileSync(resolve(f.store, 'writer.lock'), 'utf-8')).toBe('busy');
    });

    it('refuses unknown stages, unsafe roots and absent pins', () => {
        const f = fixture();
        expect(() => planStoreRetention({...f.options, spec: '../test'})).toThrow('Invalid dataset spec');
        expect(() => planStoreRetention({...f.options, retainDays: 0})).toThrow('positive integer');
        expect(() => planStoreRetention({...f.options, now: NaN})).toThrow('clock');
        expect(() => planStoreRetention({projectRoot: f.root})).toThrow('Select');
        expect(() => planStoreRetention({...f.options, keepGenerations: ['x']})).toThrow('content key');
        expect(() => planStoreRetention({...f.options, keepGenerations: ['a'.repeat(64)]})).toThrow('missing');
        mkdirSync(resolve(f.store, 'unfinished.stage'));
        expect(() => planStoreRetention(f.options)).toThrow('Unknown store entry');
    });

    it('fails closed on symlinked shards and shard files', () => {
        const f = fixture();
        const target = resolve(f.root, 'outside');
        mkdirSync(target);
        const link = resolve(f.shards, 'a'.repeat(64));
        symlinkSync(target, link, 'junction');
        expect(() => planStoreRetention(f.options)).toThrow('Symbolic link');
        rmSync(link);
        symlinkSync(target, resolve(f.shards, f.retired.unique.key, 'extra'), 'junction');
        expect(() => planStoreRetention(f.options)).toThrow('Symbolic link');
    });

    it('fails closed on corrupt pointers, generations, retained references and unknown shard contents', () => {
        const f = fixture();
        const pointer = readFileSync(f.pointer);
        writeFileSync(f.pointer, json({schema_version: 0}));
        expect(() => planStoreRetention(f.options)).toThrow('pointer');
        writeFileSync(f.pointer, pointer);
        writeFileSync(f.current.path, f.current.content + ' ');
        expect(() => planStoreRetention(f.options)).toThrow('pointer');
        writeFileSync(f.current.path, f.current.content);
        const pinned = JSON.parse(readFileSync(f.pinned.path, 'utf-8'));
        pinned.build_manifest.name = 'tampered';
        writeFileSync(f.pinned.path, json(pinned));
        expect(() => planStoreRetention(f.options)).toThrow('identity is corrupt');
        writeFileSync(f.pinned.path, f.pinned.content);
        writeFileSync(resolve(f.shards, f.retired.unique.key, 'unexpected.txt'), 'keep');
        expect(() => planStoreRetention(f.options)).toThrow('Unknown or missing files');
    });

    it('does not delete anything when a retained shard is missing', () => {
        const f = fixture();
        rmSync(resolve(f.shards, f.current.unique.key), {recursive: true});
        expect(() => planStoreRetention(f.options)).toThrow('Retained shard is missing');
        expect(existsSync(f.retired.path)).toBe(true);
    });

    it('does not offer corrupt retired manifests or a directory masquerading as a shard file for deletion', () => {
        const f = fixture();
        const retired = JSON.parse(f.retired.content);
        retired.build_manifest.name = 'corrupt retired generation';
        writeFileSync(f.retired.path, json(retired));
        expect(() => planStoreRetention(f.options)).toThrow('Generation identity is corrupt');
        writeFileSync(f.retired.path, f.retired.content);
        const image = resolve(f.shards, f.retired.unique.key, 'sample.png');
        rmSync(image);
        mkdirSync(image);
        expect(() => planStoreRetention(f.options)).toThrow('Unknown or missing files');
        expect(existsSync(f.retired.path)).toBe(true);
    });
});

describe('explorer blob retention', () => {
    function explorerFixture() {
        const f = fixture();
        const source = resolve(f.root, 'source.png');
        writeFileSync(source, 'retained image');
        const explorer = resolve(f.root, 'temp/standards-explorer-preview');
        const snapshot = publishLocalExplorerSnapshot(explorer, {tree: {}, coverage: {}, manifest: {},
            index: {schema_version: 1, generated_at: '2026-01-01', dataset: {repository: 'local', revision: 'working-tree'}, label_sets: []},
            localAssets: new Map([['train/view/sample.png', source]])}, '2026-01-01T00:00:00.000Z');
        const orphan = Buffer.from('retired image');
        const orphanPath = resolve(explorer, '.assets', digestContent(orphan).sha256);
        writeFileSync(orphanPath, orphan);
        stamp(explorer, old);
        return {...f, explorer, snapshot, orphanPath, options: {projectRoot: f.root, explorer: true, now}};
    }

    it('keeps every snapshot reference, collects only old orphan blobs, and applies without a dataset', () => {
        const f = explorerFixture();
        const plan = planStoreRetention(f.options);
        expect(plan.retainedExplorerSnapshots).toEqual([f.snapshot.snapshot_id]);
        expect(plan.candidates).toHaveLength(1);
        expect(plan.candidates[0].kind).toBe('explorer-blob');
        applyStoreRetention(f.options, plan.id, true);
        expect(existsSync(f.orphanPath)).toBe(false);
        expect(existsSync(resolve(f.snapshot.directory, 'dataset/local/train/view/sample.png'))).toBe(true);
        expect(existsSync(resolve(f.explorer, 'writer.lock'))).toBe(false);
    });

    it('preserves blobs referenced by a legacy copied snapshot and retains recent orphan blobs', () => {
        const f = explorerFixture();
        const manifest = resolve(f.snapshot.directory, 'snapshot.json');
        writeFileSync(manifest, json({schema_version: 1, snapshot_id: f.snapshot.snapshot_id, asset_count: 1}));
        stamp(f.orphanPath, now);
        expect(planStoreRetention(f.options).candidates).toEqual([]);
    });

    it('coordinates with publishers and releases the dataset lock when explorer acquisition fails', () => {
        const f = explorerFixture();
        const options = {...f.options, spec: 'test', keepGenerations: [f.pinned.id]};
        const plan = planStoreRetention(options);
        withLocalExplorerWriter(f.explorer, () => {
            expect(() => planStoreRetention(options)).toThrow('Another writer');
            expect(() => applyStoreRetention(options, plan.id, true)).toThrow('Another explorer writer');
            expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
        });
    });

    it('rejects malformed or incomplete snapshots, unknown pool entries and corrupt blobs', () => {
        const f = explorerFixture();
        const manifest = resolve(f.snapshot.directory, 'snapshot.json');
        const original = readFileSync(manifest);
        writeFileSync(manifest, json({schema_version: 88}));
        expect(() => planStoreRetention(f.options)).toThrow('Invalid explorer snapshot');
        writeFileSync(manifest, original);
        rmSync(resolve(f.snapshot.directory, 'dataset/local/train/view/sample.png'));
        expect(() => planStoreRetention(f.options)).toThrow('Incomplete explorer snapshot');
        writeFileSync(resolve(f.snapshot.directory, 'dataset/local/train/view/sample.png'), 'retained image');
        writeFileSync(f.orphanPath, 'corrupt');
        expect(() => planStoreRetention(f.options)).toThrow('Corrupt explorer blob');
        expect(() => planStoreRetention({...f.options, keepGenerations: ['a'.repeat(64)]})).toThrow('pins require');
    });
});
