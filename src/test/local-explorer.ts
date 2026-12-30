import {localCoverageAssetDigest, type LocalExplorerSnapshotPayload} from '../lib/local-explorer-snapshot.ts';
import {digestFile} from '../lib/content-identity.ts';
import {previewSelections} from '../lib/coverage-publication.ts';
import {coverageSelection, COVERAGE_INPUT_SCHEMA_VERSION, COVERAGE_PRODUCER_EPOCH} from '../lib/coverage-identity.ts';
import {buildCoverageManifest} from '../lib/standards-coverage.ts';
import type {AssetIndex} from '../lib/asset-index.ts';

/** A complete preview publication with no authored leaves, for storage and routing tests. */
export function localSnapshotPayload(
    generatedAt: string, localAssets = new Map<string, string>(), evidenceId = 'c'.repeat(64)
): LocalExplorerSnapshotPayload {
    const samples = [...localAssets.keys()].map(key => {
        const split = key.startsWith('validation/') ? 'validation' as const : 'train' as const;
        const file_name = key.slice(split.length + 1);
        return {mode: 'question' as const, split, file_name, generator: file_name.split('/')[0], view: 'sample'};
    });
    const index: AssetIndex = {
        schema_version: 1, generated_at: generatedAt, dataset: {repository: 'local', revision: 'working-tree'},
        label_sets: samples.length ? [{requested_labels: ['Counting'], samples}] : []
    };
    const knownAssetsSha256 = localCoverageAssetDigest(index, evidenceId);
    const version = 'v1.0.0';
    const bundles = previewSelections().map(selection => ({
        tree: {
            tree: {}, standardsMap: {},
            hierarchy: {...selection, roots: [], defaultRoot: '', nodes: {}}
        },
        coverage: {
            metadata: {
                generated_at: generatedAt, ontology_version: version, total_leaves_scanned: 0,
                spec_covered_count: 0, covered_count: 0, missing_generator_count: 0, missing_ontology_count: 0,
                analysis_needed_count: 0, beyond_scope_count: 0, fully_beyond_scope_count: 0
            },
            coverage: {}, tasks: []
        },
        manifest: buildCoverageManifest({
            channel: 'preview', generatedAt,
            inputs: {
                schema_version: COVERAGE_INPUT_SCHEMA_VERSION, producer_epoch: COVERAGE_PRODUCER_EPOCH,
                repository: {ref: 'working-tree', sha: 'working-tree', content_sha256: 'a'.repeat(64)},
                standards: {
                    path: selection.standard === 'ccss' ? 'public/coverage/ccss-tree.json' : 'data/standards/kmk.json',
                    sha256: 'b'.repeat(64), bytes: 42
                },
                ontology: {
                    package: 'edugraph-ts', version, dependency: version, resolved: 'local', integrity: 'test',
                    semantic_usage_sha256: 'd'.repeat(64)
                },
                selection: coverageSelection({...selection, knownAssetsSha256})
            }
        })
    }));
    const localDigests = new Map([...localAssets].map(([key, path]) => [key, digestFile(path)]));
    return {bundles, index, localAssets, evidenceId, localDigests};
}
