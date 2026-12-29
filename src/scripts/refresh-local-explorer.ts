import {parseCliArgs} from '../lib/cli.ts';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildAssetIndexBundle} from '../lib/asset-index-builder.ts';
import {
    localCoverageAssetDigest,
    pruneLocalExplorerSnapshots,
    publishLocalExplorerSnapshot,
} from '../lib/local-explorer-snapshot.ts';
import {buildCoverageBundles} from '../lib/coverage-bundles.ts';

parseCliArgs(process.argv.slice(2), {command: 'npx vite-node -c vite.node.config.js src/scripts/refresh-local-explorer.ts'});

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const snapshotRoot = resolve(projectRoot, 'temp', 'standards-explorer-preview');
const coreCacheRoot = resolve(projectRoot, 'temp', 'coverage-core');
const generatedAt = new Date().toISOString();
const reportProgress = (message: string): void => {
    process.stdout.write(`${JSON.stringify({type: 'progress', message})}\n`);
};

// Keep stdout machine-readable even if shared loaders add informational logging.
console.log = (...args: unknown[]) => console.error(...args);

reportProgress('Indexing generated samples and target labels…');
const assets = await buildAssetIndexBundle({
    projectRoot,
    repository: 'local',
    revision: 'working-tree',
    includeIsolatedForPreview: true,
});
reportProgress('Resolving CCSS and KMK Content coverage…');
const bundles = await buildCoverageBundles({
    projectRoot, root: coreCacheRoot, channel: 'preview', generatedAt,
    sourceRef: 'working-tree', sourceSha: 'working-tree', knownAssets: assets.index,
    knownAssetsSha256: localCoverageAssetDigest(assets.index, assets.evidenceId), log: console.error
});
reportProgress('Publishing the immutable local snapshot…');
const snapshot = publishLocalExplorerSnapshot(snapshotRoot, {
    bundles,
    index: assets.index,
    evidenceId: assets.evidenceId,
    localAssets: assets.localAssets,
}, generatedAt);
reportProgress('Cleaning superseded local snapshots…');
pruneLocalExplorerSnapshots(snapshotRoot);

process.stdout.write(`${JSON.stringify({
    type: 'result',
    schema_version: snapshot.schema_version,
    snapshot_id: snapshot.snapshot_id,
    generated_at: snapshot.generated_at,
    asset_count: snapshot.asset_count,
    asset_blobs_written: snapshot.asset_blobs_written,
    asset_blobs_reused: snapshot.asset_blobs_reused,
    asset_links_created: snapshot.asset_links_created,
    asset_bytes_written: snapshot.asset_bytes_written,
})}\n`);
