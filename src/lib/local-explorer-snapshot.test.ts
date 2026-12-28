import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
import type {AssetIndex} from './asset-index.ts';
import {
    localCoverageAssetDigest,
    publishLocalExplorerSnapshot,
    pruneLocalExplorerSnapshots,
    readLatestLocalExplorerSnapshot,
    withLocalExplorerWriter,
} from './local-explorer-snapshot.ts';

const roots: string[] = [];

function fixtureRoot(): string {
    const root = mkdtempSync(resolve(tmpdir(), 'edugraph-local-explorer-'));
    roots.push(root);
    return root;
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
        const digest = localCoverageAssetDigest(first);

        expect(localCoverageAssetDigest(second)).toBe(digest);
        expect(first.generated_at).toBe(index.generated_at);
        expect(localCoverageAssetDigest({...second, dataset: {...index.dataset, revision: 'other'}}))
            .not.toBe(digest);
        expect(localCoverageAssetDigest({...second, label_sets: [{...group, requested_labels: ['B']}]}))
            .not.toBe(digest);
        expect(localCoverageAssetDigest({
            ...second, label_sets: [{...group, samples: [{...sample, file_name: 'other.png'}]}],
        })).not.toBe(digest);
    });

    it('continues serving the last good snapshot when a new source image is missing', () => {
        const root = fixtureRoot();
        const payload = {tree: {}, coverage: {}, manifest: {}, index, localAssets: new Map<string, string>()};
        const previous = publishLocalExplorerSnapshot(root, payload);
        expect(() => publishLocalExplorerSnapshot(root, {
            ...payload, localAssets: new Map([['train/writing/sample.png', resolve(root, 'missing.png')]]),
        })).toThrow('Local explorer source asset is missing');
        expect(readLatestLocalExplorerSnapshot(root)).toEqual(previous);
    });

    it('coordinates publication and snapshot pruning with maintenance, releasing failed operations', () => {
        const root = fixtureRoot();
        const snapshots = resolve(root, 'snapshots');
        const payload = {tree: {}, coverage: {}, manifest: {}, index, localAssets: new Map<string, string>()};
        withLocalExplorerWriter(snapshots, () => {
            expect(() => publishLocalExplorerSnapshot(snapshots, payload)).toThrow('Another explorer writer');
            expect(() => pruneLocalExplorerSnapshots(snapshots)).toThrow('Another explorer writer');
        });
        expect(() => withLocalExplorerWriter(snapshots, () => { throw new Error('failed operation'); })).toThrow('failed operation');
        expect(existsSync(resolve(snapshots, 'writer.lock'))).toBe(false);
        expect(publishLocalExplorerSnapshot(snapshots, payload).asset_count).toBe(0);
    });

    it('publishes complete immutable data and resolves the newest snapshot', () => {
        const root = fixtureRoot();
        const source = resolve(root, 'source.png');
        writeFileSync(source, 'png');
        const payload = {
            tree: {tree: {}},
            coverage: {coverage: {}},
            manifest: {channel: 'preview'},
            index,
            localAssets: new Map([['train/writing/sample.png', source]]),
        };

        const first = publishLocalExplorerSnapshot(
            resolve(root, 'snapshots'),
            payload,
            '2026-08-16T12:00:00.000Z',
        );
        const second = publishLocalExplorerSnapshot(
            resolve(root, 'snapshots'),
            payload,
            '2026-08-16T12:01:00.000Z',
        );
        expect(second).toMatchObject({
            asset_blobs_written: 0,
            asset_blobs_reused: 1,
            asset_bytes_written: 0,
        });
        const third = publishLocalExplorerSnapshot(
            resolve(root, 'snapshots'),
            payload,
            '2026-08-16T12:02:00.000Z',
        );
        pruneLocalExplorerSnapshots(resolve(root, 'snapshots'), 2);

        expect(existsSync(first.directory)).toBe(false);
        expect(existsSync(second.directory)).toBe(true);
        expect(readLatestLocalExplorerSnapshot(resolve(root, 'snapshots'))).toMatchObject({
            snapshot_id: third.snapshot_id,
            asset_count: 1,
            asset_blobs_reused: 1,
            asset_bytes_written: 0,
        });
        expect(readFileSync(resolve(third.directory, 'dataset/local/train/writing/sample.png'), 'utf-8'))
            .toBe('png');
        expect(JSON.parse(readFileSync(resolve(third.directory, 'coverage/ccss-coverage.json'), 'utf-8')))
            .toEqual({coverage: {}});
    });

    it('rejects unsafe asset keys and removes the incomplete snapshot', () => {
        const root = fixtureRoot();
        const source = resolve(root, 'source.png');
        writeFileSync(source, 'png');
        const snapshotRoot = resolve(root, 'snapshots');
        mkdirSync(snapshotRoot, {recursive: true});

        expect(() => publishLocalExplorerSnapshot(snapshotRoot, {
            tree: {},
            coverage: {},
            manifest: {},
            index,
            localAssets: new Map([['train/../sample.png', source]]),
        })).toThrow('Invalid local explorer asset key');
        expect(readLatestLocalExplorerSnapshot(snapshotRoot)).toBeNull();
    });

    it('ignores snapshots that do not satisfy the current statistics schema', () => {
        const root = fixtureRoot();
        const snapshotRoot = resolve(root, 'snapshots');
        const incomplete = resolve(snapshotRoot, 'incomplete');
        mkdirSync(incomplete, {recursive: true});
        writeFileSync(resolve(incomplete, 'snapshot.json'), JSON.stringify({
            schema_version: 2,
            snapshot_id: 'incomplete',
            generated_at: '2026-08-16T12:00:00.000Z',
            asset_count: 1,
        }));

        expect(readLatestLocalExplorerSnapshot(snapshotRoot)).toBeNull();
    });
});
