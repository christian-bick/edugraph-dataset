import {
    existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, unlinkSync,
    utimesSync, writeFileSync
} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {digestContent, digestFile} from './content-identity.ts';
import {
    drawLockPath, evidenceImagePath, evidenceRoot, publishEvidenceStore, putEvidenceImage, readEvidenceId, releasePinPath,
    withEvidenceStage, withEvidenceWriter
} from './evidence-store.ts';
import {publishLocalExplorerSnapshot, withLocalExplorerWriter} from './local-explorer-snapshot.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';
import {localSnapshotPayload} from '../test/local-explorer.ts';
import {applyStoreRetention, planStoreRetention, type StoreRetentionOptions} from './store-retention.ts';

vi.mock('node:fs', async importOriginal => {
    const fs = await importOriginal<typeof import('node:fs')>();
    return {...fs, unlinkSync: vi.fn(fs.unlinkSync)};
});

vi.mock('./content-identity.ts', async importOriginal => {
    const identity = await importOriginal<typeof import('./content-identity.ts')>();
    return {...identity, digestFile: vi.fn(identity.digestFile)};
});

const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5e/retention');
const roots: string[] = [];
const now = Date.UTC(2026, 11, 2);
const day = 86_400_000;
const old = now - 60 * day;
const json = (value: unknown) => JSON.stringify(value) + '\n';

function stamp(path: string, time: number) {
    if (statSync(path).isDirectory()) for (const name of readdirSync(path)) stamp(resolve(path, name), time);
    utimesSync(path, new Date(time), new Date(time));
}

function fixture() {
    mkdirSync(scratch, {recursive: true});
    const root = mkdtempSync(resolve(scratch, 'retention-'));
    roots.push(root);
    const store = evidenceRoot(root);
    const image = (name: string, time = old) => {
        const source = resolve(root, 'fixture.png');
        writeFileSync(source, name);
        const digest = putEvidenceImage(store, source);
        const path = evidenceImagePath(store, digest.sha256);
        stamp(path, time);
        return {digest, path};
    };
    const shared = image('question');
    const create = (name: string, time = old) => {
        const unique = image(name);
        const samples = [shared, unique].map(({digest}, index) => ({
            image: digest, row: {spec: 'ccss', sample_key: name + index}, split: 'train', qaKey: digest.sha256
        }));
        const manifest = {
            schema: 1, renderer: CANONICAL_RENDERER_ID, specs: ['ccss', 'kmk'], sources: {ccss: name, kmk: name},
            samples, historical: [], paths: [{key: name, bindings: [{index: 0}, {index: 1}], consumers: [{spec: 'ccss'}, {spec: 'kmk'}]}]
        };
        const {id} = publishEvidenceStore(store, readEvidenceId(store), manifest);
        const path = resolve(store, 'manifests', id + '.json');
        stamp(path, time);
        return {manifest, id, path, unique};
    };
    const retired = create('retired');
    const rollback = create('rollback');
    const release = create('release');
    const recent = create('recent', now - 3 * day);
    const previous = create('previous', now - 2 * day);
    const newest = create('newest', now - day);
    const current = create('current');
    const pointer = resolve(store, 'current.json');
    mkdirSync(resolve(root, 'data/release'), {recursive: true});
    writeFileSync(releasePinPath(root), release.id + '\n');
    const lock = {
        schema: 1, renderer: CANONICAL_RENDERER_ID,
        draws: release.manifest.samples.map(({image}) => ({image}))
    };
    writeFileSync(drawLockPath(root), json(lock));
    const options: StoreRetentionOptions = {projectRoot: root, shared: true, now, keepPins: [rollback.id]};
    return {root, store, pointer, shared, retired, rollback, release, recent, previous, newest, current, options, image, create};
}

afterEach(() => {
    vi.resetAllMocks();
    for (const root of roots.splice(0)) {
        if (dirname(root) !== scratch || lstatSync(root).isSymbolicLink()) throw new Error('Unsafe fixture root.');
        rmSync(root, {recursive: true, force: true});
    }
});

describe('shared evidence retention', () => {
    it('previews without writes and keeps shared PNGs, release, active, recent and rollback pins across collection', () => {
        const f = fixture();
        const before = readFileSync(f.pointer);
        const outside = resolve(f.root, 'out/dataset/metadata.jsonl');
        mkdirSync(dirname(outside));
        writeFileSync(outside, 'never inspected');
        const plan = planStoreRetention(f.options);
        expect(plan.candidates.map(item => item.kind)).toEqual(['image', 'manifest']);
        expect(plan.reclaimableBytes).toBe(statSync(f.retired.unique.path).size + statSync(f.retired.path).size);
        expect(plan.retainedPins).toEqual([f.rollback.id, f.release.id, f.recent.id, f.previous.id, f.newest.id, f.current.id].sort());
        expect(existsSync(f.retired.path)).toBe(true);
        expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
        expect(planStoreRetention(f.options)).toEqual(plan);
        expect(() => applyStoreRetention(f.options, plan.id, false)).toThrow('offline maintenance');
        expect(applyStoreRetention(f.options, plan.id, true)).toEqual(plan);
        expect(existsSync(f.retired.path)).toBe(false);
        expect(existsSync(f.retired.unique.path)).toBe(false);
        expect(existsSync(f.shared.path)).toBe(true);
        for (const kept of [f.rollback, f.release, f.recent, f.previous, f.newest, f.current]) {
            expect(existsSync(kept.path)).toBe(true);
            expect(existsSync(kept.unique.path)).toBe(true);
        }
        expect(readFileSync(f.pointer)).toEqual(before);
        expect(readFileSync(outside, 'utf8')).toBe('never inspected');
        expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
        expect(planStoreRetention(f.options).candidates).toEqual([]);
    });

    it('retains the two newest manifests regardless of age and never reclaims recent orphan images', () => {
        const f = fixture();
        const orphan = f.image('orphan');
        const young = f.image('young', now - day);
        const options = {...f.options, retainDays: 1};
        const plan = planStoreRetention(options);
        expect(plan.retainedPins).toEqual([f.current.id, f.release.id, f.rollback.id, f.previous.id, f.newest.id].sort());
        applyStoreRetention(options, plan.id, true);
        expect(existsSync(f.recent.path)).toBe(false);
        expect(existsSync(f.previous.unique.path)).toBe(true);
        expect(existsSync(young.path)).toBe(true);
        expect(existsSync(orphan.path)).toBe(false);
    });

    it('binds the preview to the exact selection, retention inputs and complete inventory, even a redundant pin', () => {
        const f = fixture();
        const plan = planStoreRetention(f.options);
        for (const changed of [{keepPins: [f.release.id, f.rollback.id]}, {retainDays: 25}, {now: now + 60 * day}]) {
            expect(() => applyStoreRetention({...f.options, ...changed}, plan.id, true)).toThrow('changed since');
        }
        f.create('new publication');
        expect(() => applyStoreRetention(f.options, plan.id, true)).toThrow('changed since');
        expect(existsSync(f.retired.path)).toBe(true);
        expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
    });

    it('refuses writer locks and staged work, including a reused unreferenced image older than the cutoff', async () => {
        const f = fixture();
        const orphan = f.image('pending');
        const plan = planStoreRetention(f.options);
        withEvidenceWriter(f.store, f.current.id, () => {
            expect(() => planStoreRetention(f.options)).toThrow('Another writer');
            expect(() => applyStoreRetention(f.options, plan.id, true)).toThrow('Another shared evidence writer');
            expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(true);
        });
        await withEvidenceStage(f.store, f.current.id, async stage => {
            writeFileSync(resolve(stage, 'inflight.png'), 'pending');
            putEvidenceImage(f.store, resolve(stage, 'inflight.png'));
            expect(() => planStoreRetention(f.options)).toThrow('Another writer');
            expect(() => applyStoreRetention(f.options, plan.id, true)).toThrow('Another writer');
            expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
            expect(existsSync(orphan.path)).toBe(true);
        });
        expect(planStoreRetention(f.options)).toEqual(plan);
    });

    it('rejects a preview if a stage appears or the active pin changes while checking image digests', () => {
        const f = fixture();
        const stage = resolve(f.store, 'render-new');
        vi.mocked(digestFile).mockImplementationOnce(file => {
            mkdirSync(stage);
            return digestContent(readFileSync(file));
        });
        expect(() => planStoreRetention(f.options)).toThrow('writer started');
        rmSync(stage, {recursive: true});
        vi.mocked(digestFile).mockImplementationOnce(file => {
            writeFileSync(f.pointer, json({schema_version: 1, id: f.release.id}));
            return digestContent(readFileSync(file));
        });
        expect(() => planStoreRetention(f.options)).toThrow('snapshot changed');
        expect(existsSync(f.retired.path)).toBe(true);
    });

    it('unlinks manifests first and resumes after interruption without dangling image references', async () => {
        const f = fixture();
        const plan = planStoreRetention(f.options);
        const original = await vi.importActual<typeof import('node:fs')>('node:fs');
        vi.mocked(unlinkSync).mockImplementationOnce(original.unlinkSync).mockImplementationOnce(() => {
            throw new Error('interrupted');
        });
        expect(() => applyStoreRetention(f.options, plan.id, true)).toThrow('interrupted');
        expect(existsSync(f.retired.path)).toBe(false);
        expect(existsSync(f.retired.unique.path)).toBe(true);
        const retry = planStoreRetention(f.options);
        expect(retry.candidates.map(item => item.kind)).toEqual(['image']);
        applyStoreRetention(f.options, retry.id, true);
        expect(planStoreRetention(f.options).candidates).toEqual([]);
    });

    it('rejects unknown tail entries, symlinks, invalid roots, missing pins and malformed maintenance selections', () => {
        const f = fixture();
        const options = f.options;
        expect(() => planStoreRetention({...options, shared: false})).toThrow('Select');
        expect(() => planStoreRetention({...options, retainDays: 0})).toThrow('positive');
        expect(() => planStoreRetention({...options, now: NaN})).toThrow('clock');
        expect(() => planStoreRetention({...options, keepPins: ['../invalid']})).toThrow('content key');
        expect(() => planStoreRetention({...options, keepPins: ['0'.repeat(64)]})).toThrow('missing');
        expect(() => planStoreRetention({...options, explorer: true})).toThrow('does not exist');
        expect(() => applyStoreRetention(options, 'not-a-digest', true)).toThrow('content key');
        const link = resolve(f.root, 'alias');
        symlinkSync(f.store, link, 'junction');
        expect(() => planStoreRetention({...options, projectRoot: link})).toThrow('symbolic links');
        const nested = resolve(f.store, 'images', 'a'.repeat(64) + '.png');
        symlinkSync(f.store, nested, 'junction');
        expect(() => planStoreRetention(options)).toThrow('Symbolic link');
        rmSync(nested);
        mkdirSync(nested);
        expect(() => planStoreRetention(options)).toThrow('Expected store file');
        rmSync(nested, {recursive: true});
        for (const path of ['manifests/pending.tmp', 'images/.tmp', 'unknown']) {
            const file = resolve(f.store, path);
            writeFileSync(file, 'never remove');
            expect(() => planStoreRetention(options)).toThrow('Unknown');
            rmSync(file);
        }
        expect(existsSync(f.retired.path)).toBe(true);
    });

    it('validates the live pointer and committed release including its draw references', () => {
        const f = fixture();
        writeFileSync(f.pointer, json({schema_version: 1, id: f.current.id, extra: f.retired.id}));
        expect(() => planStoreRetention(f.options)).toThrow('pointer');
        writeFileSync(f.pointer, json({schema_version: 1, id: f.current.id}));
        writeFileSync(releasePinPath(f.root), f.current.id);
        expect(() => planStoreRetention(f.options)).toThrow('draw lock');
        writeFileSync(drawLockPath(f.root), json({schema: 1, renderer: CANONICAL_RENDERER_ID}));
        expect(() => planStoreRetention(f.options)).toThrow('Missing draw references');
        writeFileSync(releasePinPath(f.root), 'not-a-pin');
        expect(() => planStoreRetention(f.options)).toThrow('valid pin');
    });

    it('rejects corrupt images, damaged retired manifests and missing references before unlinking anything', () => {
        const f = fixture();
        const plan = planStoreRetention(f.options);
        writeFileSync(f.retired.path, '{}');
        expect(() => applyStoreRetention(f.options, plan.id, true)).toThrow('Corrupt shared manifest');
        writeFileSync(f.retired.path, JSON.stringify(f.retired.manifest));
        const pixels = readFileSync(f.retired.unique.path);
        writeFileSync(f.retired.unique.path, 'corrupt');
        expect(() => planStoreRetention(f.options)).toThrow('Corrupt shared image');
        writeFileSync(f.retired.unique.path, pixels);
        rmSync(f.retired.unique.path);
        expect(() => planStoreRetention(f.options)).toThrow('Missing or invalid image');
        expect(existsSync(f.retired.path)).toBe(true);
    });

    it('rejects unknown consumer and physical references even inside correctly hashed historical manifests', () => {
        const f = fixture();
        const path = f.retired.manifest.paths[0];
        for (const invalid of [{...path, bindings: [{index: 42}]}, {...path, consumers: [{spec: 'unknown'}]}]) {
            const bad = publishEvidenceStore(f.store, readEvidenceId(f.store), {...f.retired.manifest, paths: [invalid]});
            publishEvidenceStore(f.store, bad.id, f.current.manifest);
            expect(() => planStoreRetention(f.options)).toThrow('Unknown evidence reference');
            rmSync(resolve(f.store, 'manifests', bad.id + '.json'));
        }
    });
});

describe('explorer blob retention', () => {
    function explorerFixture() {
        const f = fixture();
        const source = resolve(f.root, 'source.png');
        writeFileSync(source, 'retained image');
        const explorer = resolve(f.root, 'temp/standards-explorer-preview');
        const generatedAt = '2026-01-01T00:00:00.000Z';
        const payload = localSnapshotPayload(generatedAt, new Map([['train/view/sample.png', source]]), f.current.id);
        const snapshot = publishLocalExplorerSnapshot(explorer, payload, generatedAt);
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

    it.each([1, 2])('preserves references from schema %i snapshots and retains recent orphan blobs', schema_version => {
        const f = explorerFixture();
        const manifest = resolve(f.snapshot.directory, 'snapshot.json');
        writeFileSync(manifest, json({schema_version, snapshot_id: f.snapshot.snapshot_id, asset_count: 1}));
        stamp(f.orphanPath, now);
        expect(planStoreRetention(f.options).candidates).toEqual([]);
    });

    it('coordinates with publishers and releases both locks on shared maintenance errors', () => {
        const f = explorerFixture();
        const options = {...f.options, shared: true, keepPins: [f.rollback.id]};
        const plan = planStoreRetention(options);
        withLocalExplorerWriter(f.explorer, () => {
            expect(() => planStoreRetention(options)).toThrow('Another writer');
            expect(() => applyStoreRetention(options, plan.id, true)).toThrow('Another explorer writer');
            expect(existsSync(resolve(f.store, 'writer.lock'))).toBe(false);
        });
        withEvidenceWriter(f.store, f.current.id, () => {
            expect(() => applyStoreRetention(options, plan.id, true)).toThrow('Another shared evidence writer');
            expect(existsSync(resolve(f.explorer, 'writer.lock'))).toBe(false);
        });
        applyStoreRetention(options, plan.id, true);
        expect(existsSync(f.orphanPath)).toBe(false);
        expect(existsSync(f.retired.path)).toBe(false);
    });

    it('does not inspect the shared pool, even with no active pointer', () => {
        const f = explorerFixture();
        rmSync(f.pointer);
        const plan = planStoreRetention(f.options);
        applyStoreRetention(f.options, plan.id, true);
        expect(existsSync(f.retired.path)).toBe(true);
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
        expect(() => planStoreRetention({...f.options, keepPins: ['a'.repeat(64)]})).toThrow('pins require');
    });
});
