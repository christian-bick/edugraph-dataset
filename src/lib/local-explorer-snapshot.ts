import {
    copyFileSync,
    closeSync,
    existsSync,
    linkSync,
    mkdirSync,
    openSync,
    readFileSync,
    readdirSync,
    renameSync,
    rmSync,
    writeFileSync,
} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {dirname, resolve} from 'node:path';
import type {AssetIndex} from './asset-index.ts';
import {localAssetRequestKey} from './local-assets.ts';
import {type ContentDigest, digestFile, digestIdentity, radixSortUtf8} from './content-identity.ts';
import {renameWithRetry} from './atomic-rename.ts';
import {ccssPaths, previewSelections, publishPreview, type CoverageBundle} from './coverage-publication.ts';
import {bundlePaths, COVERAGE_CATALOG_FILE} from '../types/coverage-catalog.ts';
import {activeProjectPin, evidenceRoot, withEvidenceWriter} from './evidence-store.ts';

export const LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION = 3;

export interface LocalExplorerSnapshotInfo {
    schema_version: number;
    snapshot_id: string;
    evidence_id?: string;
    generated_at: string;
    asset_count: number;
    asset_blobs_written: number;
    asset_blobs_reused: number;
    asset_links_created: number;
    asset_bytes_written: number;
    directory: string;
}

export interface LocalExplorerSnapshotPayload {
    bundles: CoverageBundle[];
    evidenceId?: string;
    index: AssetIndex;
    localAssets: ReadonlyMap<string, string>;
    localDigests?: ReadonlyMap<string, ContentDigest>;
}

/** Keep the local index timestamp in the published snapshot and exclude it from the coverage cache key. */
export function localCoverageAssetDigest(index: AssetIndex, evidenceId?: string): string {
    const {generated_at: _timestamp, ...evidence} = index;
    return digestIdentity(evidenceId ? {evidenceId, evidence} : evidence);
}

// The local snapshot root is <project>/temp/standards-explorer-preview.
function activeEvidenceId(snapshotRoot: string) {
    return activeProjectPin(resolve(snapshotRoot, '../..')) ?? undefined;
}

const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

function snapshotId(generatedAt: string): string {
    return `${generatedAt.replace(/[^0-9TZ-]/g, '-')}-${randomUUID().slice(0, 8)}`;
}

function snapshotAssetKey(path: string) {
    const key = localAssetRequestKey(path);
    return key && !key.includes('\0') && !key.includes(':') ? key : null;
}

function writeSnapshotJson(snapshotDir: string, path: string, value: unknown): void {
    const outputPath = resolve(snapshotDir, path);
    mkdirSync(dirname(outputPath), {recursive: true});
    writeFileSync(outputPath, json(value), 'utf-8');
}

export function publishLocalExplorerSnapshot(
    snapshotRoot: string,
    payload: LocalExplorerSnapshotPayload,
    generatedAt = payload.bundles[0]?.manifest.generated_at ?? new Date().toISOString(),
): LocalExplorerSnapshotInfo {
    return withLocalExplorerWriter(snapshotRoot, () => publishSnapshot(snapshotRoot, payload, generatedAt));
}

/** Shared with maintenance so blob collection cannot race snapshot publication. */
export function withLocalExplorerWriter<T>(snapshotRoot: string, operation: () => T): T {
    mkdirSync(snapshotRoot, {recursive: true});
    const path = resolve(snapshotRoot, 'writer.lock');
    let lock: number;
    try { lock = openSync(path, 'wx'); }
    catch { throw new Error(`Another explorer writer holds ${path}.`); }
    try { return operation(); }
    finally { closeSync(lock); rmSync(path); }
}

function publishSnapshot(
    snapshotRoot: string,
    payload: LocalExplorerSnapshotPayload,
    generatedAt: string,
): LocalExplorerSnapshotInfo {
    if (payload.evidenceId) {
        const indexed = new Set(payload.index.label_sets.flatMap(group =>
            group.samples.map(sample => `${sample.split}/${sample.file_name}`)));
        if (indexed.size !== payload.localAssets.size || [...indexed].some(key =>
            !payload.localAssets.has(key) || !payload.localDigests?.has(key))) {
            throw new Error('Local explorer assets differ from the selected evidence.');
        }
    }
    const assetDigest = localCoverageAssetDigest(payload.index, payload.evidenceId);
    for (const {manifest} of payload.bundles) {
        if (manifest.channel !== 'preview' || manifest.generated_at !== generatedAt
            || manifest.inputs.selection.known_assets_sha256 !== assetDigest) {
            throw new Error('Local coverage must match the preview channel, snapshot timestamp and asset index.');
        }
    }
    const id = snapshotId(generatedAt);
    const directory = resolve(snapshotRoot, id);
    const assetPool = resolve(snapshotRoot, '.assets');
    mkdirSync(directory, {recursive: true});
    let assetBlobsWritten = 0;
    let assetBlobsReused = 0;
    let assetLinksCreated = 0;
    let assetBytesWritten = 0;

    try {
        publishPreview(resolve(directory, 'coverage'), payload.bundles);
        writeSnapshotJson(directory, 'dataset/local-asset-index.json', payload.index);

        for (const [key, sourcePath] of payload.localAssets) {
            const normalizedKey = snapshotAssetKey(key);
            if (!normalizedKey || normalizedKey !== key.replaceAll('\\', '/')) {
                throw new Error(`Invalid local explorer asset key: ${key}.`);
            }
            if (!existsSync(sourcePath)) {
                throw new Error(`Local explorer source asset is missing: ${sourcePath}.`);
            }
            const identity = digestFile(sourcePath);
            const pinned = payload.localDigests?.get(key);
            if (pinned && (identity.sha256 !== pinned.sha256 || identity.bytes !== pinned.bytes)) {
                throw new Error(`Local explorer image changed after selection: ${key}.`);
            }
            const blob = resolve(assetPool, identity.sha256);
            mkdirSync(assetPool, {recursive: true});
            if (!existsSync(blob)) {
                const stagedBlob = resolve(assetPool, `.${identity.sha256}.${process.pid}.${randomUUID()}`);
                try {
                    copyFileSync(sourcePath, stagedBlob);
                    if (digestFile(stagedBlob).sha256 !== identity.sha256) {
                        throw new Error(`Local explorer image changed during copy: ${key}.`);
                    }
                    renameSync(stagedBlob, blob);
                    assetBlobsWritten++;
                    assetBytesWritten += identity.bytes;
                } catch (error) {
                    if (!existsSync(blob) || digestFile(blob).sha256 !== identity.sha256) throw error;
                    assetBlobsReused++;
                } finally {
                    rmSync(stagedBlob, {force: true});
                }
            } else {
                if (digestFile(blob).sha256 !== identity.sha256) {
                    throw new Error(`Local explorer asset blob is corrupt: ${identity.sha256}.`);
                }
                assetBlobsReused++;
            }
            const destination = resolve(directory, 'dataset', 'local', ...normalizedKey.split('/'));
            mkdirSync(dirname(destination), {recursive: true});
            try {
                linkSync(blob, destination);
                assetLinksCreated++;
            } catch {
                copyFileSync(blob, destination);
                assetBytesWritten += identity.bytes;
            }
        }

        const info: LocalExplorerSnapshotInfo = {
            schema_version: LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION,
            snapshot_id: id,
            evidence_id: payload.evidenceId,
            generated_at: generatedAt,
            asset_count: payload.localAssets.size,
            asset_blobs_written: assetBlobsWritten,
            asset_blobs_reused: assetBlobsReused,
            asset_links_created: assetLinksCreated,
            asset_bytes_written: assetBytesWritten,
            directory,
        };
        writeSnapshotJson(directory, 'snapshot.pending', {
            schema_version: info.schema_version,
            snapshot_id: info.snapshot_id,
            evidence_id: info.evidence_id,
            generated_at: info.generated_at,
            asset_count: info.asset_count,
            asset_blobs_written: info.asset_blobs_written,
            asset_blobs_reused: info.asset_blobs_reused,
            asset_links_created: info.asset_links_created,
            asset_bytes_written: info.asset_bytes_written,
        });
        const complete = () => renameWithRetry(resolve(directory, 'snapshot.pending'), resolve(directory, 'snapshot.json'));
        if (payload.evidenceId) {
            withEvidenceWriter(evidenceRoot(resolve(snapshotRoot, '../..')), payload.evidenceId, complete);
        } else {
            if (activeEvidenceId(snapshotRoot)) throw new Error('Shared evidence changed during refresh. Refresh local data again.');
            complete();
        }
        return info;
    } catch (error) {
        rmSync(directory, {recursive: true, force: true});
        throw error;
    }
}

function listLocalExplorerSnapshots(snapshotRoot: string): LocalExplorerSnapshotInfo[] {
    if (!existsSync(snapshotRoot)) return [];

    const snapshots = readdirSync(snapshotRoot, {withFileTypes: true})
        .filter(entry => entry.isDirectory())
        .flatMap(entry => {
            const directory = resolve(snapshotRoot, entry.name);
            const manifestPath = resolve(directory, 'snapshot.json');
            if (!existsSync(manifestPath)) return [];
            try {
                const value = JSON.parse(readFileSync(manifestPath, 'utf-8')) as Partial<LocalExplorerSnapshotInfo>;
                if (value.schema_version !== LOCAL_EXPLORER_SNAPSHOT_SCHEMA_VERSION
                    || value.snapshot_id !== entry.name
                    || typeof value.generated_at !== 'string'
                    || typeof value.asset_count !== 'number'
                    || typeof value.asset_blobs_written !== 'number'
                    || typeof value.asset_blobs_reused !== 'number'
                    || typeof value.asset_links_created !== 'number'
                    || typeof value.asset_bytes_written !== 'number') return [];
                return [{
                    schema_version: value.schema_version,
                    snapshot_id: value.snapshot_id,
                    evidence_id: value.evidence_id,
                    generated_at: value.generated_at,
                    asset_count: value.asset_count,
                    asset_blobs_written: value.asset_blobs_written,
                    asset_blobs_reused: value.asset_blobs_reused,
                    asset_links_created: value.asset_links_created,
                    asset_bytes_written: value.asset_bytes_written,
                    directory,
                }];
            } catch {
                return [];
            }
        });
    const byTime = new Map(snapshots.map(snapshot => [
        `${snapshot.generated_at}\0${snapshot.snapshot_id}`,
        snapshot
    ]));
    return radixSortUtf8([...byTime.keys()]).reverse().map(key => byTime.get(key)!);
}

export function readLatestLocalExplorerSnapshot(snapshotRoot: string): LocalExplorerSnapshotInfo | null {
    const evidence = activeEvidenceId(snapshotRoot);
    return listLocalExplorerSnapshots(snapshotRoot).find(snapshot => snapshot.evidence_id === evidence) ?? null;
}

/** Match only completed snapshots. Never resolve a request's snapshot parameter as a path. */
export function readRequestedLocalExplorerSnapshot(snapshotRoot: string, query: URLSearchParams) {
    const pins = query.getAll('snapshot');
    if (!pins.length) return readLatestLocalExplorerSnapshot(snapshotRoot);
    if (pins.length !== 1) return null;
    const evidence = activeEvidenceId(snapshotRoot);
    return listLocalExplorerSnapshots(snapshotRoot).find(snapshot =>
        snapshot.snapshot_id === pins[0] && snapshot.evidence_id === evidence) ?? null;
}

const previewRoot = '/coverage/preview/';
const imageRoot = '/dataset/local/';
const coverageFiles = new Set([COVERAGE_CATALOG_FILE, ...Object.values(ccssPaths)]);

/** Undefined passes through to Vite. Null rejects an invalid local route without falling back to remote data. */
export function localExplorerRequestPath(pathname: string): string | null | undefined {
    if (pathname === '/dataset/local-asset-index.json') return 'dataset/local-asset-index.json';
    if (pathname.startsWith(imageRoot)) {
        const key = snapshotAssetKey(pathname.slice(imageRoot.length));
        return key ? 'dataset/local/' + key : null;
    }
    if (!pathname.startsWith('/coverage/preview')) return undefined;
    if (!pathname.startsWith(previewRoot)) return null;
    const file = pathname.slice(previewRoot.length);
    if (coverageFiles.has(file)) return 'coverage/' + file;
    const version = file.split('/')[1];
    if (!/^[a-f0-9]{64}$/.test(version)) return null;
    const valid = previewSelections().some(({standard}) =>
        Object.values(bundlePaths(standard, version)).includes(file));
    return valid ? 'coverage/' + file : null;
}

export function pruneLocalExplorerSnapshots(snapshotRoot: string, retain = 2): void {
    if (!Number.isInteger(retain) || retain < 1) throw new Error('Snapshot retention must be a positive integer.');
    if (!existsSync(snapshotRoot)) return;
    withLocalExplorerWriter(snapshotRoot, () => {
        for (const snapshot of listLocalExplorerSnapshots(snapshotRoot).slice(retain)) {
            try {
                rmSync(snapshot.directory, {recursive: true, force: true});
            } catch {
                // An old snapshot may still have a response stream open on Windows.
                // It is safe to retain and retry cleanup after a later refresh.
            }
        }
    });
}
