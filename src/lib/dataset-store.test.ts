import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';

vi.mock('node:fs', async importOriginal => {
    const actual = await importOriginal<typeof import('node:fs')>();
    return {...actual, renameSync: vi.fn(actual.renameSync), rmSync: vi.fn(actual.rmSync)};
});
const actualFs = await vi.importActual<typeof import('node:fs')>('node:fs');

beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(renameSync).mockImplementation(actualFs.renameSync);
    vi.mocked(rmSync).mockImplementation(actualFs.rmSync);
    vi.spyOn(Atomics, 'wait').mockReturnValue('timed-out');
});
afterEach(() => vi.restoreAllMocks());
import {
    beginDatasetStoreTransaction,
    readDatasetExecutionPlan,
    readDatasetSnapshot,
    verifyDatasetSnapshotIntegrity,
    type DatasetExecutionPlan
} from './dataset-store.ts';

const executionPlan: DatasetExecutionPlan = {
    clean: false,
    changed_roots: ['view:demo'],
    removed_nodes: [],
    affected_nodes: ['view:demo'],
    rebuild_nodes: ['view:demo'],
    reuse_nodes: [],
    schedule: ['view:demo'],
    causes: {'view:demo': {root: 'view:demo'}},
    work: {current_nodes: 1, previous_nodes: 1, indexed_edges: 0, closure_edge_visits: 0, schedule_edge_visits: 0}
};

function writeSelected(
    stagingDir: string,
    generator: string,
    view: string,
    sample: string,
    content: string
): void {
    const moduleDir = resolve(stagingDir, 'train', generator);
    mkdirSync(moduleDir, {recursive: true});
    const fileName = `${sample}.png`;
    const row = {
        file_name: `${generator}/${fileName}`,
        sample_key: sample,
        generator,
        view
    };
    writeFileSync(resolve(moduleDir, fileName), content);
    appendFileSync(resolve(stagingDir, 'train', 'metadata.jsonl'), `${JSON.stringify(row)}\n`);
}

describe('dataset store', () => {
    it('publishes an immutable full generation behind a pointer', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        const transaction = beginDatasetStoreTransaction(datasetDir, {
            fullDataset: true,
            generatorIds: ['one']
        }, 'full');
        writeSelected(transaction.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');

        try {
            const candidate = transaction.prepare();
            expect(candidate.rows('train')).toHaveLength(1);
            expect(readFileSync(candidate.imagePath('train', 'sample-a'), 'utf-8')).toBe('image-a');
            transaction.commit({schema_version: 3});

            expect(existsSync(resolve(datasetDir, 'current.json'))).toBe(true);
            expect(existsSync(resolve(datasetDir, 'train'))).toBe(false);
            const published = readDatasetSnapshot(datasetDir);
            expect(published.generationId).toMatch(/^[a-f\d]{64}$/);
            expect(published.buildManifest).toEqual({schema_version: 3});
            expect(published.rows('train')[0].sample_key).toBe('sample-a');
            expect(verifyDatasetSnapshotIntegrity(published)).toEqual({
                files_verified: 1,
                bytes_read: 7,
                issues: []
            });
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('reuses an unchanged shard and replaces only a selected pair', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-delta-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        try {
            const first = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: true,
                generatorIds: ['one']
            }, 'first');
            writeSelected(first.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');
            first.commit({version: 1});
            const firstSnapshot = readDatasetSnapshot(datasetDir);
            const retainedKey = Object.values(firstSnapshot.shardReferences)[0].key;

            const second = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: false,
                generatorIds: ['two'],
                viewIds: ['view-b']
            }, 'second');
            writeSelected(second.stagingDir, 'two', 'view-b', 'sample-b', 'image-b');
            const candidate = second.prepare();
            expect(candidate.rows('train').map(row => row.sample_key)).toEqual(['sample-a', 'sample-b']);
            expect(Object.values(candidate.shardReferences).some(ref => ref.key === retainedKey)).toBe(true);
            second.commit({version: 2});

            const published = readDatasetSnapshot(datasetDir);
            expect(published.rows('train').map(row => row.sample_key)).toEqual(['sample-a', 'sample-b']);
            expect(second.stats()).toMatchObject({shards_written: 1, shards_reused: 1});
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('publishes graph-only metadata without rewriting image shards', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-graph-only-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        try {
            const first = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: true,
                generatorIds: ['one']
            }, 'first');
            writeSelected(first.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');
            first.commit({graph: 'before', last_execution: executionPlan});
            const original = readDatasetSnapshot(datasetDir);
            const originalShard = Object.values(original.shardReferences)[0].key;
            expect(readDatasetExecutionPlan(datasetDir)).toEqual(executionPlan);

            const graphOnly = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: false,
                pairKeys: [],
                generatorIds: []
            }, 'graph-only');
            graphOnly.commit({graph: 'after'}, executionPlan);

            const published = readDatasetSnapshot(datasetDir);
            expect(published.buildManifest).toEqual({graph: 'after'});
            expect(Object.values(published.shardReferences)[0].key).toBe(originalShard);
            expect(published.rows('train').map(row => row.sample_key)).toEqual(['sample-a']);
            expect(graphOnly.stats()).toMatchObject({shards_written: 0, shards_reused: 1});
            const generations = resolve(root, 'out', '.dataset-store', 'dataset-test', 'generations');
            const bundle = resolve(generations, published.generationId!);
            expect(existsSync(resolve(generations, `${original.generationId}.json`))).toBe(true);
            expect(readdirSync(bundle).sort()).toEqual(['execution.json', 'manifest.json']);
            const manifest = readFileSync(resolve(bundle, 'manifest.json'), 'utf8');
            expect(manifest.trim().split('\n')).toHaveLength(1);
            expect(JSON.parse(manifest).execution).toMatchObject({sha256: expect.stringMatching(/^[a-f\d]{64}$/)});
            expect(readDatasetExecutionPlan(datasetDir)).toEqual(executionPlan);

            const logPath = resolve(bundle, 'execution.json');
            const log = readFileSync(logPath, 'utf8');
            writeFileSync(logPath, log.replace('view:demo', 'view:swap'));
            expect(readDatasetSnapshot(datasetDir).buildManifest).toEqual({graph: 'after'});
            expect(() => readDatasetExecutionPlan(datasetDir)).toThrow('failed execution log integrity verification');
            rmSync(logPath);
            expect(() => readDatasetSnapshot(datasetDir)).toThrow('missing or incomplete execution log');
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('replaces an exact pair without selecting sibling views of the same generator', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-pair-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        try {
            const first = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: true,
                generatorIds: ['one']
            }, 'pair-first');
            writeSelected(first.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');
            writeSelected(first.stagingDir, 'one', 'view-b', 'sample-b', 'image-b');
            first.commit({version: 1});

            const second = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: false,
                generatorIds: ['one'],
                pairKeys: ['one#view-a']
            }, 'pair-second');
            writeSelected(second.stagingDir, 'one', 'view-a', 'sample-a2', 'image-a2');
            second.commit({version: 2});

            expect(readDatasetSnapshot(datasetDir).rows('train').map(row => row.sample_key)).toEqual([
                'sample-a2',
                'sample-b'
            ]);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('reuses an identical immutable bundle and rewrites a damaged one', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-idempotent-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        try {
            const publish = (id: string) => {
                const transaction = beginDatasetStoreTransaction(datasetDir, {
                    fullDataset: true,
                    generatorIds: ['one']
                }, id);
                try {
                    writeSelected(transaction.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');
                    transaction.commit({version: 1}, executionPlan);
                    return readDatasetSnapshot(datasetDir).generationId;
                } finally {
                    transaction.rollback();
                }
            };

            const first = publish('first');
            expect(publish('second')).toBe(first);
            const bundle = resolve(root, 'out', '.dataset-store', 'dataset-test', 'generations', first!);
            const path = resolve(bundle, 'execution.json');
            const log = readFileSync(path, 'utf8');
            writeFileSync(path, log.replace('view:demo', 'view:swap'));
            expect(publish('corrupt')).toBe(first);
            expect(readFileSync(path, 'utf8')).toBe(log);

            rmSync(path);
            expect(() => readDatasetSnapshot(datasetDir)).toThrow('run generate:dataset for this spec to republish it');
            expect(readDatasetSnapshot(datasetDir, {requireExecutionLog: false}).generationId).toBe(first);
            expect(publish('missing')).toBe(first);
            expect(readDatasetExecutionPlan(datasetDir)).toEqual(executionPlan);
            expect(readdirSync(resolve(bundle, '..')).sort()).toEqual([first]);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('lets a scoped writer replace a generation whose execution log is damaged', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-scoped-repair-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        try {
            const first = beginDatasetStoreTransaction(datasetDir, {fullDataset: true, generatorIds: ['one']}, 'first');
            writeSelected(first.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');
            first.commit({version: 1}, executionPlan);
            const damagedId = readDatasetSnapshot(datasetDir).generationId!;
            rmSync(resolve(root, 'out', '.dataset-store', 'dataset-test', 'generations', damagedId, 'execution.json'));

            const scoped = beginDatasetStoreTransaction(datasetDir, {fullDataset: false, generatorIds: ['two']}, 'scoped');
            writeSelected(scoped.stagingDir, 'two', 'view-b', 'sample-b', 'image-b');
            scoped.commit({version: 2}, executionPlan);
            const published = readDatasetSnapshot(datasetDir);
            expect(published.generationId).not.toBe(damagedId);
            expect(published.rows('train').map(row => row.sample_key)).toEqual(['sample-a', 'sample-b']);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('still rejects a damaged flat generation it cannot rewrite as a bundle', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-flat-corrupt-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        try {
            const publish = (id: string) => {
                const transaction = beginDatasetStoreTransaction(datasetDir, {fullDataset: true, generatorIds: ['one']}, id);
                try {
                    writeSelected(transaction.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');
                    transaction.commit({version: 1});
                    return readDatasetSnapshot(datasetDir).generationId;
                } finally {
                    transaction.rollback();
                }
            };
            const first = publish('first');
            const path = resolve(root, 'out', '.dataset-store', 'dataset-test', 'generations', `${first}.json`);
            writeFileSync(path, `${readFileSync(path, 'utf8')} `);
            expect(() => publish('corrupt')).toThrow(/failed (pointer integrity|immutable identity) verification/);
            expect(readFileSync(path, 'utf8').endsWith(' ')).toBe(true);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('reports corrupt live image bytes without trusting the pointer alone', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-corrupt-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        try {
            const transaction = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: true,
                generatorIds: ['one']
            }, 'corrupt');
            writeSelected(transaction.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');
            transaction.commit({version: 1});
            const snapshot = readDatasetSnapshot(datasetDir);
            writeFileSync(snapshot.imagePath('train', 'sample-a'), 'damaged');
            expect(verifyDatasetSnapshotIntegrity(snapshot).issues).toEqual([
                'Image integrity mismatch for sample-a.'
            ]);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('requires a full generation to replace an obsolete physical layout', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-obsolete-'));
        const datasetDir = resolve(root, 'out', 'dataset-test');
        mkdirSync(resolve(datasetDir, 'train', 'one'), {recursive: true});
        const row = {file_name: 'one/sample.png', sample_key: 'obsolete', generator: 'one', view: 'view'};
        writeFileSync(resolve(datasetDir, 'train', 'metadata.jsonl'), `${JSON.stringify(row)}\n`);
        writeFileSync(resolve(datasetDir, 'train', 'one', 'sample.png'), 'obsolete-image');
        writeFileSync(resolve(datasetDir, 'manifest.json'), JSON.stringify({schema_version: 2}));
        try {
            expect(() => readDatasetSnapshot(datasetDir)).toThrow('has no current.json pointer');
            expect(() => beginDatasetStoreTransaction(datasetDir, {
                fullDataset: false,
                generatorIds: ['one']
            }, 'unsafe-scope')).toThrow('has no current.json pointer');

            const replacement = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: true,
                generatorIds: ['one']
            }, 'replacement');
            writeSelected(replacement.stagingDir, 'one', 'view', 'current', 'current-image');
            replacement.commit({schema_version: 8});

            const snapshot = readDatasetSnapshot(datasetDir);
            expect(snapshot.rows('train').map(current => current.sample_key)).toEqual(['current']);
            expect(snapshot.buildManifest).toEqual({schema_version: 8});
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });
});


describe('dataset store rename failures', () => {
    const roots: string[] = [];
    function fixture() {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-store-rename-'));
        roots.push(root);
        const datasetDir = resolve(root, 'out', 'dataset-test');
        const initial = beginDatasetStoreTransaction(datasetDir, {fullDataset: true, generatorIds: ['one']}, 'before');
        writeSelected(initial.stagingDir, 'one', 'view-a', 'sample-a', 'image-a');
        initial.commit({version: 1});
        const before = readFileSync(resolve(datasetDir, 'current.json'), 'utf8');
        const next = beginDatasetStoreTransaction(datasetDir, {fullDataset: true, generatorIds: ['one']}, 'after');
        writeSelected(next.stagingDir, 'one', 'view-a', 'sample-b', 'image-b');
        return {root, datasetDir, before, next};
    }
    const failure = (code: string) => Object.assign(new Error(`simulated ${code}`), {code});
    const isShard = (destination: string) => /[\\/]shards[\\/][a-f\d]{64}$/.test(destination);
    afterEach(() => {
        for (const root of roots.splice(0)) {
            if (!root.startsWith(resolve(tmpdir(), 'edugraph-store-rename-'))) throw new Error('Unexpected fixture cleanup path');
            rmSync(root, {recursive: true, force: true});
        }
    });

    it.each(['EACCES', 'EPERM', 'EBUSY'])('retries transient %s without changing immutable admission', code => {
        const {datasetDir, next} = fixture();
        let attempts = 0;
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            if (isShard(String(destination)) && ++attempts === 1) throw failure(code);
            actualFs.renameSync(source, destination);
        });
        next.commit({version: 2});
        expect(attempts).toBe(2);
        expect(Atomics.wait).toHaveBeenCalledExactlyOnceWith(expect.any(Int32Array), 0, 0, 100);
        const current = readDatasetSnapshot(datasetDir);
        expect(current.rows('train').map(row => row.sample_key)).toEqual(['sample-b']);
        expect(verifyDatasetSnapshotIntegrity(current).issues).toEqual([]);
        expect(next.stats()).toMatchObject({shards_written: 1, shards_reused: 0});
    });

    it('bounds permanent shard denial and preserves the published pointer', () => {
        const {root, datasetDir, before, next} = fixture();
        const denied = failure('EACCES');
        let attempts = 0;
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            if (isShard(String(destination))) { attempts++; throw denied; }
            actualFs.renameSync(source, destination);
        });
        expect(() => next.prepare()).toThrow(denied);
        expect(attempts).toBe(5);
        expect(vi.mocked(Atomics.wait).mock.calls.map(call => call[3])).toEqual([100, 200, 400, 800]);
        expect(readFileSync(resolve(datasetDir, 'current.json'), 'utf8')).toBe(before);
        expect(readdirSync(resolve(root, 'out', '.dataset-store', 'dataset-test', 'shards'))
            .some(name => name.includes('.stage-'))).toBe(false);
        next.rollback();
        expect(existsSync(resolve(root, 'out', '.dataset-store', 'dataset-test', 'writer.lock'))).toBe(false);
    });

    it('does not retry unrelated filesystem errors', () => {
        const {datasetDir, before, next} = fixture();
        const denied = failure('EXDEV');
        let attempts = 0;
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            if (isShard(String(destination))) { attempts++; throw denied; }
            actualFs.renameSync(source, destination);
        });
        expect(() => next.prepare()).toThrow(denied);
        expect(attempts).toBe(1);
        expect(Atomics.wait).not.toHaveBeenCalled();
        expect(readFileSync(resolve(datasetDir, 'current.json'), 'utf8')).toBe(before);
        next.rollback();
    });

    it('keeps the previous pointer when the complete generation bundle cannot be published', () => {
        const {root, datasetDir, before, next} = fixture();
        const generations = resolve(root, 'out', '.dataset-store', 'dataset-test', 'generations');
        const beforeEntries = readdirSync(generations);
        const denied = failure('EXDEV');
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            if (/[\\/]generations[\\/][a-f\d]{64}$/.test(String(destination))) throw denied;
            actualFs.renameSync(source, destination);
        });
        expect(() => next.commit({version: 2}, executionPlan)).toThrow(denied);
        expect(readFileSync(resolve(datasetDir, 'current.json'), 'utf8')).toBe(before);
        expect(readdirSync(generations)).toEqual(beforeEntries);
        next.rollback();
    });

    it('verifies a destination that appears during rename before reusing it', () => {
        const {datasetDir, next} = fixture();
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            actualFs.renameSync(source, destination);
            if (isShard(String(destination))) throw failure('EACCES');
        });
        next.commit({version: 2});
        expect(Atomics.wait).not.toHaveBeenCalled();
        expect(next.stats()).toMatchObject({shards_written: 0, shards_reused: 1});
        expect(verifyDatasetSnapshotIntegrity(readDatasetSnapshot(datasetDir)).issues).toEqual([]);
    });

    it('rejects a corrupt collision instead of treating its existence as admission', () => {
        const {datasetDir, before, next} = fixture();
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            actualFs.renameSync(source, destination);
            if (isShard(String(destination))) {
                writeFileSync(resolve(String(destination), 'sample-b.png'), 'corrupt');
                throw failure('EACCES');
            }
        });
        expect(() => next.prepare()).toThrow('has a corrupt file');
        expect(Atomics.wait).not.toHaveBeenCalled();
        expect(readFileSync(resolve(datasetDir, 'current.json'), 'utf8')).toBe(before);
        expect(next.stats().shards_reused).toBe(0);
        next.rollback();
    });

    it('retries a transient pointer rename while retaining transaction ordering', () => {
        const {datasetDir, next} = fixture();
        let pointerAttempts = 0;
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            if (String(source).includes('.pointer-') && ++pointerAttempts === 1) throw failure('EBUSY');
            actualFs.renameSync(source, destination);
        });
        next.commit({version: 2});
        expect(pointerAttempts).toBe(2);
        expect(Atomics.wait).toHaveBeenCalledExactlyOnceWith(expect.any(Int32Array), 0, 0, 100);
        expect(readDatasetSnapshot(datasetDir).rows('train')[0].sample_key).toBe('sample-b');
        expect(() => next.rollback()).not.toThrow();
    });

    it('restores the original pointer after permanent publication denial and allows caller rollback', () => {
        const {root, datasetDir, before, next} = fixture();
        const denied = failure('EPERM');
        let restoreAttempts = 0;
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            if (String(source).includes('.pointer-')) throw denied;
            if (String(source).includes('.backup-') && ++restoreAttempts === 1) throw failure('EBUSY');
            actualFs.renameSync(source, destination);
        });
        expect(() => next.commit({version: 2})).toThrow(denied);
        expect(readFileSync(resolve(datasetDir, 'current.json'), 'utf8')).toBe(before);
        expect(restoreAttempts).toBe(2);
        expect(() => next.commit({version: 3})).toThrow('already finished');
        expect(() => next.rollback()).not.toThrow();
        expect(existsSync(resolve(root, 'out', '.dataset-store', 'dataset-test', 'writer.lock'))).toBe(false);
    });

    it.each(['pointer', 'render'])('releases the writer lock despite %s staging cleanup denial', stage => {
        const {root, datasetDir, next} = fixture();
        const deniedPath = stage === 'pointer'
            ? resolve(root, 'out', '.dataset-test.pointer-after') : next.stagingDir;
        const denied = failure('EACCES');
        vi.mocked(rmSync).mockImplementation((path, options) => {
            if (String(path) === deniedPath) throw denied;
            actualFs.rmSync(path, options);
        });
        expect(() => next.commit({version: 2})).toThrow(denied);
        // Publication already succeeded; housekeeping failure must not undo it or
        // leave a lock that prevents the next legitimate writer from starting.
        expect(readDatasetSnapshot(datasetDir).rows('train')[0].sample_key).toBe('sample-b');
        expect(existsSync(resolve(root, 'out', '.dataset-store', 'dataset-test', 'writer.lock'))).toBe(false);
        expect(() => next.rollback()).not.toThrow();
        expect(() => next.commit({version: 3})).toThrow('already finished');
        const later = beginDatasetStoreTransaction(datasetDir, {fullDataset: true, generatorIds: ['one']}, 'later');
        later.rollback();
    });

    it('retains the old pointer backup if persistent denial also prevents restoration', () => {
        const {root, datasetDir, before, next} = fixture();
        vi.mocked(renameSync).mockImplementation((source, destination) => {
            if (String(source).includes('.pointer-') || String(source).includes('.backup-')) throw failure('EACCES');
            actualFs.renameSync(source, destination);
        });
        expect(() => next.commit({version: 2})).toThrow('simulated EACCES');
        expect(existsSync(datasetDir)).toBe(false);
        expect(() => next.commit({version: 3})).toThrow('already finished');
        const backup = resolve(root, 'out', '.dataset-test.backup-after', 'current.json');
        expect(readFileSync(backup, 'utf8')).toBe(before);
        expect(() => next.rollback()).not.toThrow();
        expect(readFileSync(backup, 'utf8')).toBe(before);
        expect(existsSync(resolve(root, 'out', '.dataset-store', 'dataset-test', 'writer.lock'))).toBe(false);
    });
});
