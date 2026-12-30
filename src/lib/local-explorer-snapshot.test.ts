import {existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
import type {AssetIndex} from './asset-index.ts';
import {digestFile} from './content-identity.ts';
import {readCoveragePublication} from './coverage-publication.ts';
import {localSnapshotPayload} from '../test/local-explorer.ts';
import {publishEvidenceStore} from './evidence-store.ts';
import {parseCoverageCatalog} from '../types/coverage-catalog.ts';
import {
    LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION,
    localCoverageAssetDigest,
    localExplorerRequestPath,
    publishLocalExplorerSnapshot,
    pruneLocalExplorerSnapshots,
    readLatestLocalExplorerSnapshot,
    readRequestedLocalExplorerSnapshot,
    withLocalExplorerWriter,
} from './local-explorer-snapshot.ts';

const roots: string[] = [];

function fixtureRoot() {
    const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5e/readers');
    mkdirSync(scratch, {recursive: true});
    const root = mkdtempSync(resolve(scratch, 'snapshot-'));
    roots.push(root);
    const pool = resolve(root, 'out/.shared-evidence');
    const first = publishEvidenceStore(pool, null, {pixels: 'selected'});
    return {
        project: root, root: resolve(root, 'temp/standards-explorer-preview'), pool, first,
        payloadFor: (generatedAt: string, assets?: Map<string, string>) => localSnapshotPayload(generatedAt, assets, first.id)
    };
}

const index: AssetIndex = {
    schema_version: 1,
    generated_at: '2026-08-16T12:00:00.000Z',
    dataset: {repository: 'local', revision: 'working-tree'},
    label_sets: [],
};

afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, {recursive: true, force: true});
});

describe('local explorer snapshots', () => {
    it('requires every selected question and solution to retain its pinned bytes before publication', () => {
        const {project, root, first, payloadFor} = fixtureRoot();
        const samples = (['question', 'solution'] as const).map(mode => ({
            mode, split: 'train' as const, file_name: `counting/${mode}.png`, generator: 'counting', view: 'dots'
        }));
        const localAssets = new Map(samples.map(sample => {
            const path = resolve(project, sample.mode + '.png');
            writeFileSync(path, sample.mode);
            return ['train/' + sample.file_name, path];
        }));
        const payload = payloadFor(index.generated_at, localAssets);
        payload.index.label_sets = [{requested_labels: ['Counting'], samples}];
        const digest = localCoverageAssetDigest(payload.index, first.id);
        for (const {manifest} of payload.bundles) manifest.inputs.selection.known_assets_sha256 = digest;
        const previous = publishLocalExplorerSnapshot(root, payload);
        expect(previous.asset_count).toBe(2);
        expect(() => publishLocalExplorerSnapshot(root, {...payload, localAssets: new Map()})).toThrow('selected evidence');
        expect(() => publishLocalExplorerSnapshot(root, {...payload, localDigests: new Map()})).toThrow('selected evidence');
        const source = localAssets.get('train/counting/solution.png')!;
        writeFileSync(source, 'tampered');
        expect(() => publishLocalExplorerSnapshot(root, payload)).toThrow('solution.png');
        expect(readLatestLocalExplorerSnapshot(root)).toEqual(previous);
        expect(readFileSync(resolve(previous.directory, 'dataset/local/train/counting/solution.png'), 'utf8')).toBe('solution');
        expect(readdirSync(root).sort()).toEqual(['.assets', previous.snapshot_id]);
    });

    it('rejects same-size stale blobs instead of indexing corrupt cached images', () => {
        const {project, root, payloadFor} = fixtureRoot();
        const file = resolve(project, 'source.png');
        writeFileSync(file, 'abc');
        mkdirSync(resolve(root, '.assets'), {recursive: true});
        writeFileSync(resolve(root, '.assets', digestFile(file).sha256), 'xyz');
        const payload = payloadFor(index.generated_at, new Map([['train/writing/sample.png', file]]));
        expect(() => publishLocalExplorerSnapshot(root, payload)).toThrow('asset blob is corrupt');
        expect(readLatestLocalExplorerSnapshot(root)).toBeNull();
    });

    it('ignores publication time but invalidates coverage on changed labels or samples', () => {
        const sample = {
            split: 'train' as const,
            file_name: 'sample.png',
            generator: 'generator',
            view: 'view',
            mode: 'question' as const,
        };
        const group = {requested_labels: ['A'], samples: [sample]};
        const first = {...index, label_sets: [group]};
        const second = {...first, generated_at: '2026-08-16T12:01:00.000Z'};
        const key = (value: AssetIndex) => localCoverageAssetDigest(value, 'a'.repeat(64));
        const digest = key(first);

        expect(key(second)).toBe(digest);
        expect(first.generated_at).toBe(index.generated_at);
        expect(key({...second, dataset: {...index.dataset, revision: 'other'}}))
            .not.toBe(digest);
        expect(key({...second, label_sets: [{...group, requested_labels: ['B']}]}))
            .not.toBe(digest);
        expect(key({
            ...second, label_sets: [{...group, samples: [{...sample, file_name: 'other.png'}]}],
        })).not.toBe(digest);
    });

    it('continues serving the last good snapshot when a new source image is missing', () => {
        const {root, project, payloadFor} = fixtureRoot();
        const source = resolve(project, 'source.png');
        writeFileSync(source, 'png');
        const payload = payloadFor(index.generated_at, new Map([['train/writing/sample.png', source]]));
        const previous = publishLocalExplorerSnapshot(root, payload);
        rmSync(source);
        expect(() => publishLocalExplorerSnapshot(root, payload)).toThrow('Local explorer source asset is missing');
        expect(readLatestLocalExplorerSnapshot(root)).toEqual(previous);
    });

    it('binds local coverage and snapshot reads to the active pool even when only image bytes change', () => {
        const {root, pool, first, payloadFor} = fixtureRoot();
        const requested = (snapshot: string) => readRequestedLocalExplorerSnapshot(root, new URLSearchParams({snapshot}));
        const payload = payloadFor(index.generated_at);
        const digest = localCoverageAssetDigest(payload.index, first.id);
        const current = publishLocalExplorerSnapshot(root, payload);
        expect(requested(current.snapshot_id)).toEqual(current);
        expect(current.evidence_id).toBe(first.id);
        const next = publishEvidenceStore(pool, first.id, {pixels: 'second'});
        expect(localCoverageAssetDigest(payload.index, next.id)).not.toBe(digest);
        expect(requested(current.snapshot_id)).toBeNull();
        expect(readLatestLocalExplorerSnapshot(root)).toBeNull();
        expect(() => publishLocalExplorerSnapshot(root, payload)).toThrow('snapshot changed');
        publishEvidenceStore(pool, next.id, first.manifest);
        expect(readLatestLocalExplorerSnapshot(root)).toEqual(current);
    });

    it('refuses unpinned snapshots and requires a current pointer to serve a pinned snapshot', () => {
        const {root, pool, payloadFor} = fixtureRoot();
        const current = publishLocalExplorerSnapshot(root, payloadFor(index.generated_at));
        const requested = () => readRequestedLocalExplorerSnapshot(root, new URLSearchParams({snapshot: current.snapshot_id}));
        const receipt = resolve(current.directory, 'snapshot.json');
        writeFileSync(receipt, JSON.stringify({...current, evidence_id: undefined}));
        expect(requested()).toBeNull();
        expect(readLatestLocalExplorerSnapshot(root)).toBeNull();
        writeFileSync(receipt, JSON.stringify(current));
        const pointer = resolve(pool, 'current.json');
        rmSync(pointer);
        for (const corrupt of [false, true]) {
            if (corrupt) writeFileSync(pointer, 'truncated');
            expect(requested()).toBeNull();
            expect(readRequestedLocalExplorerSnapshot(root, new URLSearchParams())).toBeNull();
            expect(() => readLatestLocalExplorerSnapshot(root)).toThrow(/evidence/i);
            expect(() => publishLocalExplorerSnapshot(root, payloadFor(index.generated_at))).toThrow();
        }
    });

    it('rejects mismatched preview channel, timestamp, evidence and missing bundles before advancing the snapshot', () => {
        const {root, payloadFor} = fixtureRoot();
        const previous = publishLocalExplorerSnapshot(root, payloadFor(index.generated_at));
        const generatedAt = '2026-08-16T12:01:00.000Z';
        const payload = payloadFor(generatedAt);
        const publish = () => publishLocalExplorerSnapshot(root, payload, generatedAt);
        const {manifest} = payload.bundles[1];
        manifest.channel = 'latest';
        expect(publish).toThrow('preview channel');
        manifest.channel = 'preview';
        manifest.generated_at = index.generated_at;
        expect(publish).toThrow('snapshot timestamp');
        manifest.generated_at = generatedAt;
        payload.index.dataset.revision = 'different evidence';
        expect(publish).toThrow('asset index');
        payload.index.dataset.revision = index.dataset.revision;
        payload.bundles.pop();
        expect(publish).toThrow('Incomplete set');
        payload.bundles.pop();
        expect(publish).toThrow('No coverage bundles');
        expect(readLatestLocalExplorerSnapshot(root)).toEqual(previous);
        expect(readdirSync(root)).toEqual([previous.snapshot_id]);
    });

    it('coordinates publication and snapshot pruning with maintenance, releasing failed operations', () => {
        const {root: snapshots, payloadFor} = fixtureRoot();
        const payload = payloadFor(index.generated_at);
        withLocalExplorerWriter(snapshots, () => {
            expect(() => publishLocalExplorerSnapshot(snapshots, payload)).toThrow('Another explorer writer');
            expect(() => pruneLocalExplorerSnapshots(snapshots)).toThrow('Another explorer writer');
        });
        expect(() => withLocalExplorerWriter(snapshots, () => { throw new Error('failed operation'); })).toThrow('failed operation');
        expect(existsSync(resolve(snapshots, 'writer.lock'))).toBe(false);
        expect(publishLocalExplorerSnapshot(snapshots, payload).asset_count).toBe(0);
    });

    it('publishes complete immutable data and resolves the newest snapshot', () => {
        const {root: snapshots, project, payloadFor} = fixtureRoot();
        const source = resolve(project, 'source.png');
        writeFileSync(source, 'png');
        const assets = new Map([['train/writing/sample.png', source]]);
        const publish = (at: string) => publishLocalExplorerSnapshot(snapshots, payloadFor(at, assets), at);
        const pinned = (id: string) => readRequestedLocalExplorerSnapshot(snapshots, new URLSearchParams({snapshot: id}));
        const first = publish(index.generated_at);
        const second = publish('2026-08-16T12:01:00.000Z');
        expect(second).toMatchObject({
            asset_blobs_written: 0,
            asset_blobs_reused: 1,
            asset_bytes_written: 0,
        });
        const third = publish('2026-08-16T12:02:00.000Z');
        expect(pinned(first.snapshot_id)).toEqual(first);
        expect(readRequestedLocalExplorerSnapshot(snapshots, new URLSearchParams())).toEqual(third);
        pruneLocalExplorerSnapshots(snapshots, 2);

        expect(existsSync(first.directory)).toBe(false);
        expect(existsSync(second.directory)).toBe(true);
        expect(pinned(first.snapshot_id)).toBeNull();
        expect(pinned(second.snapshot_id)).toEqual(second);
        expect(pinned('')).toBeNull();
        expect(pinned('../' + third.snapshot_id)).toBeNull();
        expect(readRequestedLocalExplorerSnapshot(snapshots, new URLSearchParams(
            'snapshot=' + first.snapshot_id + '&snapshot=' + third.snapshot_id
        ))).toBeNull();
        expect(readLatestLocalExplorerSnapshot(snapshots)).toMatchObject({
            snapshot_id: third.snapshot_id,
            asset_count: 1,
            asset_blobs_reused: 1,
            asset_bytes_written: 0,
        });
        expect(readFileSync(resolve(third.directory, 'dataset/local/train/writing/sample.png'), 'utf-8'))
            .toBe('png');
        const published = readCoveragePublication(resolve(third.directory, 'coverage'));
        const expected = payloadFor(third.generated_at, assets);
        expect(published).toEqual(expected.bundles);
        expect(published.map(bundle => bundle.tree.hierarchy?.standard)).toEqual(['ccss', 'kmk']);
        const read = (url: string) => JSON.parse(readFileSync(resolve(third.directory, localExplorerRequestPath(url)!), 'utf8'));
        const catalog = parseCoverageCatalog(read('/coverage/preview/coverage-catalog.json'), 'preview');
        for (const [position, bundle] of catalog.bundles.entries()) {
            for (const key of ['tree', 'coverage', 'manifest'] as const) {
                expect(read('/coverage/preview/' + bundle[key])).toEqual(published[position][key]);
            }
        }
        expect(read('/coverage/preview/ccss-coverage.json')).toEqual(published[0].coverage);
        expect(read('/dataset/local-asset-index.json')).toEqual(expected.index);
        expect(localExplorerRequestPath('/dataset/local/train/writing/sample.png')).toBe('dataset/local/train/writing/sample.png');
    });

    it('rejects unrecognized or unsafe local files and passes through non-local routes', () => {
        const version = 'a'.repeat(64);
        for (const path of [
            '/coverage/preview', '/coverage/preview/', '/coverage/preview/kmk-tree.json',
            '/coverage/preview%2Fccss-tree.json',
            '/coverage/preview/../latest/ccss-tree.json', '/coverage/preview/bundles/bad/kmk-tree.json',
            '/coverage/preview/bundles/' + version + '/private.json',
            '/coverage/preview/bundles/' + version + '/%2e%2e/ccss-tree.json',
            '/coverage/preview/bundles/' + version + '/kmk-coverage.json.bak',
            '/dataset/local/train/../sample.png', '/dataset/local/train/view/png%00.png',
            '/dataset/local/train/C:/secret.png'
        ]) expect(localExplorerRequestPath(path), path).toBeNull();
        expect(localExplorerRequestPath('/coverage/latest/ccss-tree.json')).toBeUndefined();
        expect(localExplorerRequestPath('/dataset/asset-index.json')).toBeUndefined();
    });

    it('rejects unsafe asset keys and removes the incomplete snapshot', () => {
        const {root: snapshotRoot, project, payloadFor} = fixtureRoot();
        const source = resolve(project, 'source.png');
        writeFileSync(source, 'png');
        mkdirSync(snapshotRoot, {recursive: true});

        for (const key of ['train/../sample.png', 'train/C:/sample.png']) {
            const payload = payloadFor(index.generated_at, new Map([[key, source]]));
            expect(() => publishLocalExplorerSnapshot(snapshotRoot, payload)).toThrow('Invalid local explorer asset key');
        }
        expect(readLatestLocalExplorerSnapshot(snapshotRoot)).toBeNull();
    });

    it('ignores snapshots that do not satisfy the current statistics schema', () => {
        const {root: snapshotRoot, payloadFor} = fixtureRoot();
        const incomplete = resolve(snapshotRoot, 'incomplete');
        mkdirSync(incomplete, {recursive: true});
        writeFileSync(resolve(incomplete, 'snapshot.json'), JSON.stringify({
            schema_version: LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION,
            snapshot_id: 'incomplete',
            generated_at: '2026-08-16T12:00:00.000Z',
            asset_count: 1,
        }));

        expect(readLatestLocalExplorerSnapshot(snapshotRoot)).toBeNull();
        writeFileSync(resolve(incomplete, 'snapshot.json'), 'truncated');
        expect(readLatestLocalExplorerSnapshot(snapshotRoot)).toBeNull();
        const snapshot = publishLocalExplorerSnapshot(snapshotRoot, payloadFor(index.generated_at));
        writeFileSync(resolve(snapshot.directory, 'snapshot.json'), JSON.stringify({...snapshot, schema_version: 2}));
        expect(readLatestLocalExplorerSnapshot(snapshotRoot)).toBeNull();
    });
});
