import { describe, expect, it, vi } from 'vitest';
import * as problemIdentity from '../types/problem-identity.ts';
import {digestIdentity} from './content-identity.ts';
import {mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import {Ability, Area, Scope} from 'edugraph-ts';
import {
    DATASET_MANIFEST_SCHEMA_VERSION,
    DatasetManifest,
    DatasetManifestBuild,
    DatasetManifestEntry,
    affectedDatasetExecutionPairKeys,
    affectedDatasetPairKeys,
    assertDatasetGenerationScope,
    assertDatasetManifestUpgradeScope,
    buildDatasetManifest,
    buildGenerationGraph,
    createDatasetManifest,
    dependencyGraphVqaCacheKey,
    datasetFreshnessIssues,
    datasetRendererIssues,
    mergeObservedDatasetBuild,
    moduleFilterMatches,
    persistedManifestBuild,
    planObservedDatasetSourceDelta,
    recordedModulePaths,
    resolveDatasetGenerationBaseline
} from './dataset-manifest.ts';
import { currentRendererEnvironment } from './render-environment.ts';
import {
    DEPENDENCY_NODE_KINDS,
    createDependencyGraphSnapshot,
    planDependencyDelta,
    type DependencyGraphSnapshot
} from './dependency-planner.ts';
import {buildVqaValidationContext} from './vqa-cache.ts';
import {createWorkCounters} from './work-counters.ts';
import {beginDatasetStoreTransaction, emptyDatasetSnapshot, readDatasetExecutionPlan, readDatasetSnapshot} from './dataset-store.ts';
import {buildDependencyMatchingIndex, matchTargets} from './matching.ts';
import {PROBLEM_TYPES_PATH} from './type-parser.ts';

const dependencyGraph = createDependencyGraphSnapshot([]);

const entry: DatasetManifestEntry = {
    generator: 'writing',
    view: 'numbers-write-standard',
    renderer_environment: currentRendererEnvironment(),
    sample_counts: { train: 2, val: 0 },
    generated_splits: ['train', 'val'],
    execution_nodes: [],
    render_nodes: [],
    validation_nodes: []
};

function manifest(overrides: Partial<DatasetManifest> = {}): DatasetManifest {
    return {
        schema_version: DATASET_MANIFEST_SCHEMA_VERSION,
        planner_epoch: dependencyGraph.planner_epoch,
        complete: true,
        spec: 'ccss',
        ontology_dependency: 'ontology-v1',
        ontology_provenance_hash: 'ontology-provenance-v1',
        generated_at: '2026-01-01T00:00:00.000Z',
        dependency_graph: dependencyGraph,
        entries: { 'writing#numbers-write-standard': entry },
        ...overrides
    };
}

function build(
    entries: Record<string, DatasetManifestEntry>,
    graph: DependencyGraphSnapshot = dependencyGraph
) {
    return {
        entries,
        dependency_graph: graph,
        source_stats: {directories_read: 0, files_read: 0, bytes_read: 0},
        ontology_semantics: {
            ontology_entities: 0,
            ontology_relations: 0
        }
    };
}

describe('resolveDatasetGenerationBaseline', () => {
    it('requires a whole-dataset run to upgrade an existing manifest schema', () => {
        const legacy = {schema_version: 9};
        expect(() => assertDatasetManifestUpgradeScope(legacy, false)).toThrow('run a full generation with --rebuild-graph');
        expect(() => assertDatasetManifestUpgradeScope(legacy, true)).not.toThrow();
        expect(() => assertDatasetManifestUpgradeScope(manifest(), false)).not.toThrow();
        expect(() => assertDatasetManifestUpgradeScope(null, false)).not.toThrow();
    });

    it('ignores a pointerless layout only for a complete replacement', () => {
        const root = mkdtempSync(resolve(tmpdir(), 'edugraph-generation-baseline-'));
        const datasetDir = resolve(root, 'dataset');
        mkdirSync(resolve(datasetDir, 'train'), {recursive: true});
        writeFileSync(resolve(datasetDir, 'manifest.json'), JSON.stringify({schema_version: 2}));

        try {
            const replacement = resolveDatasetGenerationBaseline(datasetDir, true);
            expect(replacement.previousManifest).toBeNull();
            expect(replacement.datasetSnapshot?.rows('train')).toEqual([]);

            expect(() => resolveDatasetGenerationBaseline(datasetDir, false))
                .toThrow('has no current.json pointer');
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });
});

describe('datasetFreshnessIssues', () => {
    it('accepts matching pair inputs and metadata counts', () => {
        expect(datasetFreshnessIssues(manifest(), 'ccss', build({
            'writing#numbers-write-standard': entry
        }))).toEqual([]);
    });

    it('requires a manifest', () => {
        expect(datasetFreshnessIssues(null, 'ccss', build({}))).toEqual([
            'manifest.json is missing; regenerate this dataset.'
        ]);
    });

    it('requires an explicit rebuild for legacy graph formats', () => {
        expect(datasetFreshnessIssues(manifest({dependency_graph: {...dependencyGraph, schema_version: 4}}), 'ccss', build({})))
            .toContain('manifest dependency graph format is unsupported; rebuild generation plans.');
    });

    it('rejects ontology provenance that differs from the reconstructed graph inputs', () => {
        const current = build({'writing#numbers-write-standard': entry}) as DatasetManifestBuild;
        current.ontology_semantics.dependency = 'ontology-v2';
        current.ontology_semantics.provenance_hash = 'ontology-provenance-v2';
        expect(datasetFreshnessIssues(manifest(), 'ccss', current)).toContain(
            'manifest ontology provenance differs from the exact installed ontology.'
        );
    });

    it('reports missing pairs and metadata count shifts', () => {
        const current = {
            'writing#numbers-write-standard': {...entry, sample_counts: {train: 1, val: 1}},
            'writing#numbers-write-stroke': {
                ...entry,
                view: 'numbers-write-stroke',
                sample_counts: { train: 4, val: 0 }
            }
        };
        const issues = datasetFreshnessIssues(manifest(), 'ccss', build(current));
        expect(issues).toContain(
            'writing#numbers-write-standard metadata counts changed since generation.'
        );
        expect(issues).toContain('writing#numbers-write-stroke is missing from the manifest.');
    });

    it('reports entries that no longer match', () => {
        expect(datasetFreshnessIssues(manifest(), 'ccss', build({}))).toContain(
            'writing#numbers-write-standard remains in the manifest but no longer matches the current spec.'
        );
    });

    it('reports removed graph pairs even when their manifest entries are absent', () => {
        const previousGraph = createDependencyGraphSnapshot([
            {id: 'pair:writing#removed-view', kind: 'generation-pair', input_hash: 'before', dependencies: []},
            {id: 'pair:unselected#removed-view', kind: 'generation-pair', input_hash: 'before', dependencies: []}
        ]);
        const previous = manifest({dependency_graph: previousGraph, entries: {}});
        expect(datasetFreshnessIssues(previous, 'ccss', build({}), generator => generator === 'writing')).toEqual([
            'writing#removed-view remains in the manifest but no longer matches the current spec.'
        ]);
    });

    it('rejects a still-matched pair with zero rows even when its recorded counts were zero', () => {
        const key = 'writing#numbers-write-standard';
        const pairNode = `pair:${key}`;
        const graph = createDependencyGraphSnapshot([
            {id: pairNode, kind: 'generation-pair', input_hash: 'inputs', dependencies: []}
        ]);
        const entries = {[key]: {...entry, sample_counts: {train: 0, val: 0}, render_nodes: [pairNode]}};
        expect(datasetFreshnessIssues(manifest({dependency_graph: graph, entries}), 'ccss', build(entries, graph)))
            .toEqual([`${key} matches the current spec but has no dataset rows.`]);
    });

    it('reports changed generated content or task fingerprints', () => {
        const key = 'writing#numbers-write-standard';
        const pairNode = `pair:${key}`;
        const graph = (imageHash: string) => createDependencyGraphSnapshot([
            {id: pairNode, kind: 'generation-pair', input_hash: 'inputs', dependencies: []},
            {id: 'image:sample', kind: 'image', input_hash: imageHash, dependencies: [pairNode]}
        ]);
        const entries = {[key]: {...entry, render_nodes: [pairNode, 'image:sample']}};
        const previous = manifest({dependency_graph: graph('before'), entries});
        expect(datasetFreshnessIssues(previous, 'ccss', build(entries, graph('after')))).toContain(
            '1 selected dependency node(s) are stale; first affected path: image:sample.'
        );
    });

    it('reports removed render nodes of a selected recorded pair', () => {
        const key = 'writing#numbers-write-standard';
        const pairNode = `pair:${key}`;
        const pair = {id: pairNode, kind: 'generation-pair' as const, input_hash: 'inputs', dependencies: []};
        const image = {id: 'image:sample', kind: 'image' as const, input_hash: 'image', dependencies: [pairNode]};
        const previous = manifest({
            dependency_graph: createDependencyGraphSnapshot([pair, image]),
            entries: {[key]: {...entry, render_nodes: [pairNode, 'image:sample']}}
        });
        const current = build({[key]: {...entry, render_nodes: [pairNode]}}, createDependencyGraphSnapshot([pair]));
        expect(datasetFreshnessIssues(previous, 'ccss', current))
            .toEqual(['1 selected render dependency node(s) were removed; first was image:sample.']);
        expect(datasetFreshnessIssues(previous, 'ccss', current, () => false)).toEqual([]);
    });

    it('limits entry checks to selected pairs', () => {
        const empty = {...entry, view: 'empty-view', sample_counts: {train: 0, val: 0}};
        const previous = manifest({entries: {
            'writing#numbers-write-standard': entry,
            'other#numbers-write-standard': {...entry, generator: 'other'}
        }});
        const current = build({'writing#numbers-write-standard': entry, 'other#empty-view': {...empty, generator: 'other'}});
        expect(datasetFreshnessIssues(previous, 'ccss', current, generator => generator === 'writing')).toEqual([]);
        expect(datasetFreshnessIssues(previous, 'ccss', current, generator => generator === 'other')).toEqual([
            'other#empty-view matches the current spec but has no dataset rows.',
            'other#empty-view is missing from the manifest.',
            'other#numbers-write-standard remains in the manifest but no longer matches the current spec.'
        ]);
    });

    it('reports selected rows that no current or recorded entry claims', () => {
        const current: DatasetManifestBuild = {
            ...build({'writing#numbers-write-standard': entry}),
            row_pair_keys: ['dropped#numbers-write-standard', 'writing#numbers-write-standard', 'unselected#view']
        };
        expect(datasetFreshnessIssues(manifest(), 'ccss', current, generator => generator !== 'unselected')).toEqual([
            'dropped#numbers-write-standard has dataset rows but no longer matches the current spec; '
                + 'only an unfiltered generate:dataset removes them.'
        ]);
        const obsolete: DatasetManifestBuild = {...build({}), row_pair_keys: ['writing#numbers-write-standard']};
        expect(datasetFreshnessIssues(manifest(), 'ccss', obsolete)).toEqual([
            'writing#numbers-write-standard remains in the manifest but no longer matches the current spec.'
        ]);
    });
});

describe('persistedManifestBuild', () => {
    it('recounts rows from the snapshot and lists every pair that has rows', () => {
        const previous = manifest({entries: {
            'writing#numbers-write-standard': entry,
            'writing#vanished-view': {...entry, view: 'vanished-view', sample_counts: {train: 3, val: 1}}
        }});
        const reused = persistedManifestBuild(previous, [
            ['train', [{generator: 'writing', view: 'numbers-write-standard'}, {generator: 'dropped', view: 'v'}]],
            ['val', [{generator: 'writing', view: 'numbers-write-standard'}]]
        ]);
        expect(reused.dependency_graph).toBe(previous.dependency_graph);
        expect(reused.entries['writing#numbers-write-standard'].sample_counts).toEqual({train: 1, val: 1});
        expect(reused.entries['writing#vanished-view'].sample_counts).toEqual({train: 0, val: 0});
        expect(reused.row_pair_keys).toEqual(['dropped#v', 'writing#numbers-write-standard']);
        expect(reused.ontology_semantics).toMatchObject({
            dependency: 'ontology-v1', provenance_hash: 'ontology-provenance-v1'
        });
        expect(datasetFreshnessIssues(previous, 'ccss', reused)).toEqual([
            'writing#numbers-write-standard metadata counts changed since generation.',
            'writing#vanished-view matches the current spec but has no dataset rows.',
            'writing#vanished-view metadata counts changed since generation.',
            'dropped#v has dataset rows but no longer matches the current spec; only an unfiltered generate:dataset removes them.'
        ]);
    });
});

describe('removed module selection', () => {
    it('recovers module paths from recorded spec edges', () => {
        const graph = createDependencyGraphSnapshot([
            {id: 'generator:foo', kind: 'generator-module', input_hash: 'g', dependencies: [
                'generator-capability:foo', 'source:src/generators/statistics/fo-base/spec.ts',
                'source:src/generators/statistics/foo/spec.ts'
            ]},
            {id: 'generator:orphan', kind: 'generator-module', input_hash: 'g', dependencies: [
                'source:src/generators/statistics/fo-base/spec.ts'
            ]},
            {id: 'generator-capability:foo', kind: 'generator-capability', input_hash: 'c', dependencies: []},
            {id: 'view:bar', kind: 'view-module', input_hash: 'v', dependencies: [
                'source:src/visuals/views/bar/spec.ts'
            ]},
            {id: 'view:baz', kind: 'view-module', input_hash: 'v', dependencies: []},
            ...['src/generators/statistics/fo-base/spec.ts', 'src/generators/statistics/foo/spec.ts',
                'src/visuals/views/bar/spec.ts'].map(path => ({
                id: `source:${path}`, kind: 'source-file' as const, input_hash: path, dependencies: []
            }))
        ]);
        expect([...recordedModulePaths(graph, 'generator')]).toEqual([['foo', 'statistics/foo']]);
        expect([...recordedModulePaths(graph, 'view')]).toEqual([['bar', 'bar']]);
        expect(recordedModulePaths(undefined, 'view').size).toBe(0);
    });

    it('matches filters as discovery does and unknown paths conservatively', () => {
        expect(moduleFilterMatches('foo', 'foo', 'statistics/foo')).toBe(true);
        expect(moduleFilterMatches('statistics/foo', 'foo', 'statistics/foo')).toBe(true);
        expect(moduleFilterMatches('statistics', 'foo', 'statistics/foo')).toBe(true);
        expect(moduleFilterMatches('geometry', 'foo', 'statistics/foo')).toBe(false);
        expect(moduleFilterMatches('bar', 'bar', 'bar')).toBe(true);
        expect(moduleFilterMatches('views', 'bar', 'bar')).toBe(false);
        expect(moduleFilterMatches('anything', 'foo', undefined)).toBe(true);
    });
});

describe('assertDatasetGenerationScope', () => {
    it('rejects a scope that would leave the rows of a removed pair behind', () => {
        const removedKey = 'gone#view';
        const keptKey = 'kept#view';
        const node = (id: string) => ({id, kind: 'generation-pair' as const, input_hash: 'inputs', dependencies: []});
        const previous = manifest({
            dependency_graph: createDependencyGraphSnapshot([node(`pair:${removedKey}`), node(`pair:${keptKey}`)]),
            entries: {
                [removedKey]: {...entry, generator: 'gone', view: 'view', render_nodes: [`pair:${removedKey}`]},
                [keptKey]: {...entry, generator: 'kept', view: 'view', render_nodes: [`pair:${keptKey}`]}
            }
        });
        const current = build({[keptKey]: previous.entries[keptKey]},
            createDependencyGraphSnapshot([node(`pair:${keptKey}`)]));
        expect(() => assertDatasetGenerationScope(previous, current, {fullDataset: false, generatorIds: ['kept']}))
            .toThrow(`first is ${removedKey} via pair:${removedKey} (removed)`);
        expect(() => assertDatasetGenerationScope(previous, current, {fullDataset: false, generatorIds: ['gone']}))
            .not.toThrow();
        expect(() => assertDatasetGenerationScope(previous, current, {
            fullDataset: false, generatorIds: [], pairKeys: [removedKey]
        })).not.toThrow();
    });
});

describe('datasetRendererIssues', () => {
    it('requires every generated pair to use the expected renderer', () => {
        expect(datasetRendererIssues(manifest(), currentRendererEnvironment())).toEqual([]);
        expect(datasetRendererIssues(manifest(), 'canonical')).toEqual([
            `writing#numbers-write-standard was rendered by "${currentRendererEnvironment()}" instead of "canonical".`
        ]);
    });
});

describe('updateDatasetManifest', () => {
    it('plans an exact pair from a persisted authored-source ownership edge', () => {
        const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-observed-plan-'));
        const sourcePath = resolve(projectRoot, 'src', 'generators', 'demo', 'generator.ts');
        const problemsPath = resolve(projectRoot, PROBLEM_TYPES_PATH);
        mkdirSync(resolve(sourcePath, '..'), {recursive: true});
        mkdirSync(resolve(problemsPath, '..'), {recursive: true});
        writeFileSync(sourcePath, 'export const version = 2;\n');
        writeFileSync(problemsPath, 'export const version = 2;\n');
        const previousGraph = createDependencyGraphSnapshot([
            {
                id: 'source:src/generators/demo/generator.ts',
                kind: 'source-file',
                input_hash: 'before',
                dependencies: [],
                output: {content_hash: 'before', bytes: 26}
            },
            {
                id: `source:${PROBLEM_TYPES_PATH}`,
                kind: 'source-file',
                input_hash: 'before',
                dependencies: [],
                output: {content_hash: 'before', bytes: 26}
            },
            {
                id: 'generator:demo',
                kind: 'generator-module',
                input_hash: 'demo',
                dependencies: ['source:src/generators/demo/generator.ts']
            },
            {
                id: 'pair:demo#view',
                kind: 'generation-pair',
                input_hash: 'pair',
                dependencies: ['generator:demo']
            }
        ]);
        const pairEntry: DatasetManifestEntry = {
            ...entry,
            generator: 'demo',
            view: 'view',
            execution_nodes: ['pair:demo#view'],
            render_nodes: ['pair:demo#view']
        };

        try {
            const result = planObservedDatasetSourceDelta({
                projectRoot,
                previous: manifest({
                    dependency_graph: previousGraph,
                    entries: {'demo#view': pairEntry}
                }),
                changedFiles: ['src/generators/demo/generator.ts'],
                candidateNodes: ['generator:demo']
            });

            expect(result?.pairKeys).toEqual(['demo#view']);
            expect(result?.plan.changed_roots).toEqual([
                'source:src/generators/demo/generator.ts'
            ]);
            expect(result?.plan.affected_nodes).toContain('pair:demo#view');
            expect(planObservedDatasetSourceDelta({
                projectRoot,
                previous: manifest({
                    dependency_graph: previousGraph,
                    entries: {'demo#view': pairEntry}
                }),
                changedFiles: [
                    'src/generators/demo/generator.ts',
                    'src/spec/ccss/targets.ts'
                ],
                candidateNodes: ['generator:demo']
            })).toBeNull();
            // Membership can add pairs even when problems.ts is also a runtime source.
            expect(planObservedDatasetSourceDelta({
                projectRoot,
                previous: manifest({dependency_graph: previousGraph, entries: {'demo#view': pairEntry}}),
                changedFiles: [PROBLEM_TYPES_PATH],
                candidateNodes: ['generator:demo']
            })).toBeNull();
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });

    it('merges a rebuilt pair subgraph without replacing unrelated entries', () => {
        const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-observed-merge-'));
        const target = {id: 'target', labels: []};
        const tuples = matchTargets([target], [
            {generatorId: 'demo', labels: [], problemType: 'ArithmeticPairProblem'},
            {generatorId: 'other', labels: [], problemType: 'ArithmeticPairProblem'}
        ], [{viewId: 'view', supportedLabels: [], problemType: 'ArithmeticPairProblem'}]).tuples;
        const previousGraph = createDependencyGraphSnapshot([
            {id: 'pair:demo#view', kind: 'generation-pair', input_hash: 'old', dependencies: []},
            {id: 'image:demo-sample', kind: 'image', input_hash: 'old', dependencies: ['pair:demo#view']},
            {id: 'pair:other#view', kind: 'generation-pair', input_hash: 'other', dependencies: []},
            {id: 'image:other-sample', kind: 'image', input_hash: 'other', dependencies: ['pair:other#view']},
            {
                id: 'asset-index:ccss:target',
                kind: 'asset-index-record',
                input_hash: 'asset',
                dependencies: ['image:demo-sample', 'image:other-sample']
            }
        ], undefined, buildDependencyMatchingIndex([target], tuples));
        const partialGraph = createDependencyGraphSnapshot([
            {id: 'pair:demo#view', kind: 'generation-pair', input_hash: 'new', dependencies: []},
            {id: 'image:demo-sample', kind: 'image', input_hash: 'new', dependencies: ['pair:demo#view']},
            {
                id: 'asset-index:ccss:target',
                kind: 'asset-index-record',
                input_hash: 'asset',
                dependencies: ['image:demo-sample']
            }
        ]);
        const demoEntry: DatasetManifestEntry = {
            ...entry,
            generator: 'demo',
            view: 'view',
            execution_nodes: ['pair:demo#view', 'image:demo-sample'],
            render_nodes: ['pair:demo#view', 'image:demo-sample']
        };
        const otherEntry: DatasetManifestEntry = {
            ...entry,
            generator: 'other',
            view: 'view',
            execution_nodes: ['pair:other#view', 'image:other-sample'],
            render_nodes: ['pair:other#view', 'image:other-sample']
        };

        try {
            const result = mergeObservedDatasetBuild({
                projectRoot,
                specName: 'ccss',
                previous: manifest({
                    dependency_graph: previousGraph,
                    entries: {'demo#view': demoEntry, 'other#view': otherEntry}
                }),
                observedGraph: previousGraph,
                partial: build({
                    'demo#view': {...demoEntry, sample_counts: {train: 3, val: 0}}
                }, partialGraph),
                pairKeys: ['demo#view']
            });

            expect(result.entries['demo#view'].sample_counts.train).toBe(3);
            expect(result.entries['other#view']).toEqual(otherEntry);
            expect(result.dependency_graph.nodes['pair:demo#view'].input_hash).toBe('new');
            expect(result.dependency_graph.nodes['pair:other#view'].input_hash).toBe('other');
            expect(result.dependency_graph.nodes['asset-index:ccss:target'].dependencies)
                .toEqual(['image:demo-sample', 'image:other-sample']);
            expect(result.dependency_graph.matching_index)
                .toEqual(previousGraph.matching_index);
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });

    it('publishes rendered and validation-only observed deltas in one graph', () => {
        const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-observed-mixed-'));
        const previousGraph = createDependencyGraphSnapshot([
            {id: 'source:render.tsx', kind: 'source-file', input_hash: 'render-old', dependencies: []},
            {id: 'source:checklist.md', kind: 'source-file', input_hash: 'checklist-old', dependencies: []},
            {id: 'view:rendered', kind: 'view-module', input_hash: 'view', dependencies: ['source:render.tsx']},
            {id: 'pair:demo#rendered', kind: 'generation-pair', input_hash: 'pair', dependencies: ['view:rendered']},
            {id: 'image:demo', kind: 'image', input_hash: 'image-old', dependencies: ['pair:demo#rendered']},
            {id: 'pair:other#validated', kind: 'generation-pair', input_hash: 'other-pair', dependencies: []},
            {id: 'image:other', kind: 'image', input_hash: 'other-image', dependencies: ['pair:other#validated']},
            {
                id: 'vqa:other',
                kind: 'vqa-record',
                input_hash: 'vqa-old',
                dependencies: ['image:other', 'source:checklist.md']
            }
        ]);
        const observedGraph = createDependencyGraphSnapshot([
            {id: 'source:render.tsx', kind: 'source-file', input_hash: 'render-new', dependencies: []},
            {id: 'source:checklist.md', kind: 'source-file', input_hash: 'checklist-new', dependencies: []},
            {id: 'view:rendered', kind: 'view-module', input_hash: 'view', dependencies: ['source:render.tsx']},
            {id: 'pair:demo#rendered', kind: 'generation-pair', input_hash: 'pair', dependencies: ['view:rendered']},
            {id: 'image:demo', kind: 'image', input_hash: 'image-old', dependencies: ['pair:demo#rendered']},
            {id: 'pair:other#validated', kind: 'generation-pair', input_hash: 'other-pair', dependencies: []},
            {id: 'image:other', kind: 'image', input_hash: 'other-image', dependencies: ['pair:other#validated']},
            {
                id: 'vqa:other',
                kind: 'vqa-record',
                input_hash: 'vqa-old',
                dependencies: ['image:other', 'source:checklist.md']
            }
        ]);
        const currentGraph = createDependencyGraphSnapshot([
            {id: 'source:render.tsx', kind: 'source-file', input_hash: 'render-new', dependencies: []},
            {id: 'source:checklist.md', kind: 'source-file', input_hash: 'checklist-new', dependencies: []},
            {id: 'view:rendered', kind: 'view-module', input_hash: 'view', dependencies: ['source:render.tsx']},
            {id: 'pair:demo#rendered', kind: 'generation-pair', input_hash: 'pair', dependencies: ['view:rendered']},
            {id: 'image:demo', kind: 'image', input_hash: 'image-new', dependencies: ['pair:demo#rendered']},
            {id: 'pair:other#validated', kind: 'generation-pair', input_hash: 'other-pair', dependencies: []},
            {id: 'image:other', kind: 'image', input_hash: 'other-image', dependencies: ['pair:other#validated']},
            {
                id: 'vqa:other',
                kind: 'vqa-record',
                input_hash: 'vqa-new',
                dependencies: ['image:other', 'source:checklist.md']
            }
        ]);
        const renderedEntry: DatasetManifestEntry = {
            ...entry,
            generator: 'demo',
            view: 'rendered',
            execution_nodes: ['pair:demo#rendered', 'image:demo'],
            render_nodes: ['pair:demo#rendered', 'image:demo']
        };
        const validatedEntry: DatasetManifestEntry = {
            ...entry,
            generator: 'other',
            view: 'validated',
            execution_nodes: ['pair:other#validated', 'image:other', 'vqa:other'],
            render_nodes: ['pair:other#validated', 'image:other'],
            validation_nodes: ['vqa:other']
        };
        const previous = manifest({
            dependency_graph: previousGraph,
            entries: {
                'demo#rendered': renderedEntry,
                'other#validated': validatedEntry
            }
        });
        const plan = planDependencyDelta(previousGraph, observedGraph);
        const partial = build({
            'demo#rendered': renderedEntry,
            'other#validated': validatedEntry
        }, currentGraph);

        try {
            expect(affectedDatasetPairKeys(plan, partial, previous)).toEqual(['demo#rendered']);
            const graphPairs = affectedDatasetExecutionPairKeys(plan, previous);
            expect(graphPairs).toEqual(['demo#rendered', 'other#validated']);

            const result = mergeObservedDatasetBuild({
                projectRoot,
                specName: 'ccss',
                previous,
                observedGraph,
                partial,
                pairKeys: graphPairs
            });

            expect(result.dependency_graph.nodes['source:checklist.md'].input_hash)
                .toBe('checklist-new');
            expect(result.dependency_graph.nodes['vqa:other'].input_hash).toBe('vqa-new');
            expect(planDependencyDelta(result.dependency_graph, currentGraph).changed_roots).toEqual([]);
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });

    it('does not schedule pixel generation for a validation-only ontology definition delta', () => {
        const graph = (definitionHash: string) => createDependencyGraphSnapshot([
            {id: 'ontology:Addition', kind: 'ontology-entity', input_hash: 'identity', dependencies: []},
            {
                id: 'ontology-definition:Addition',
                kind: 'ontology-entity',
                input_hash: definitionHash,
                dependencies: ['ontology:Addition']
            },
            {id: 'pair:demo#view', kind: 'generation-pair', input_hash: 'pair', dependencies: []},
            {
                id: 'vqa:sample',
                kind: 'vqa-record',
                input_hash: 'vqa',
                dependencies: ['pair:demo#view', 'ontology-definition:Addition']
            }
        ]);
        const previousGraph = graph('before');
        const currentGraph = graph('after');
        const pairEntry: DatasetManifestEntry = {
            ...entry,
            generator: 'demo',
            view: 'view',
            execution_nodes: ['pair:demo#view', 'vqa:sample'],
            render_nodes: ['pair:demo#view'],
            validation_nodes: ['vqa:sample']
        };
        const plan = planDependencyDelta(previousGraph, currentGraph);

        expect(plan.affected_nodes).toContain('vqa:sample');
        expect(affectedDatasetExecutionPairKeys(
            plan,
            manifest({dependency_graph: previousGraph, entries: {'demo#view': pairEntry}})
        )).toEqual(['demo#view']);
        expect(affectedDatasetPairKeys(
            plan,
            build({'demo#view': pairEntry}, currentGraph),
            manifest({dependency_graph: previousGraph, entries: {'demo#view': pairEntry}})
        )).toEqual([]);
    });

    it('selects exact current and removed pairs from a delta', () => {
        const graph = (sourceHash: string, pair: string) => createDependencyGraphSnapshot([
            {id: 'source:module', kind: 'source-file', input_hash: sourceHash, dependencies: []},
            {id: `pair:${pair}`, kind: 'generation-pair', input_hash: pair, dependencies: ['source:module']}
        ]);
        const previousGraph = graph('before', 'writing#old-view');
        const currentGraph = graph('after', 'writing#new-view');
        const plan = planDependencyDelta(previousGraph, currentGraph);
        const oldEntry = {
            ...entry,
            view: 'old-view',
            execution_nodes: ['pair:writing#old-view'],
            render_nodes: ['pair:writing#old-view']
        };
        const newEntry = {
            ...entry,
            view: 'new-view',
            execution_nodes: ['pair:writing#new-view'],
            render_nodes: ['pair:writing#new-view']
        };

        expect(affectedDatasetPairKeys(
            plan,
            build({'writing#new-view': newEntry}, currentGraph),
            manifest({dependency_graph: previousGraph, entries: {'writing#old-view': oldEntry}})
        )).toEqual(['writing#new-view', 'writing#old-view']);
    });

    it('rejects a scoped update when a changed dependency also reaches an unselected pair', () => {
        const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-manifest-scope-'));
        const ontologyDependency = 'https://example.test/ontology-v1.tgz';
        writeFileSync(resolve(projectRoot, 'package.json'), JSON.stringify({
            dependencies: {'edugraph-ts': ontologyDependency}
        }));
        writeFileSync(resolve(projectRoot, 'package-lock.json'), JSON.stringify({
            packages: {
                'node_modules/edugraph-ts': {
                    version: '1.0.0',
                    resolved: ontologyDependency,
                    integrity: 'sha512-v1'
                }
            }
        }));
        const graph = (sourceHash: string) => createDependencyGraphSnapshot([
            {
                id: 'source:shared',
                kind: 'source-file',
                input_hash: sourceHash,
                dependencies: []
            },
            {
                id: 'pair:writing#numbers-write-standard',
                kind: 'generation-pair',
                input_hash: 'pair-a',
                dependencies: ['source:shared']
            },
            {
                id: 'pair:comparison#numbers-compare',
                kind: 'generation-pair',
                input_hash: 'pair-b',
                dependencies: ['source:shared']
            }
        ]);
        const previousGraph = graph('before');
        const comparison = {
            ...entry,
            generator: 'comparison',
            view: 'numbers-compare',
            execution_nodes: ['pair:comparison#numbers-compare'],
            render_nodes: ['pair:comparison#numbers-compare']
        };
        const writing = {
            ...entry,
            execution_nodes: ['pair:writing#numbers-write-standard'],
            render_nodes: ['pair:writing#numbers-write-standard']
        };
        const previous = manifest({
            dependency_graph: previousGraph,
            entries: {
                'writing#numbers-write-standard': writing,
                'comparison#numbers-compare': comparison
            }
        });

        try {
            expect(() => createDatasetManifest({
                projectRoot,
                specName: 'ccss',
                build: build({
                    'writing#numbers-write-standard': writing,
                    'comparison#numbers-compare': comparison
                }, graph('after')),
                scope: {
                    fullDataset: false,
                    generatorIds: ['writing'],
                    viewIds: ['numbers-write-standard']
                },
                previous
            })).toThrow('outside its selection');
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });
});

describe('buildDatasetManifest', () => {
    it('invalidates only the owning family when its identity projection version changes', () => {
        const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-beaker-identity-'));
        const write = (file: string, content: string) => {
            const path = resolve(projectRoot, file);
            mkdirSync(resolve(path, '..'), {recursive: true});
            writeFileSync(path, content);
        };
        const models = [
            {generatorId: 'beakers', viewId: 'beaker-view', problemType: 'MeasurementLinePlotFractionProblem'},
            {generatorId: 'lengths', viewId: 'length-view', problemType: 'MeasurementDataProblem'}
        ];
        const generators = models.map(({generatorId, problemType}) => ({generatorId, problemType,
            generalLabels: [Area.StatisticalVariable], labels: [Area.StatisticalVariable], schema: {},
            spec: {generatorId, generalLabels: [Area.StatisticalVariable]},
            module: {id: generatorId, relativePath: generatorId, absolutePath: resolve(projectRoot, 'src/generators', generatorId), category: null}}));
        const views = models.map(({viewId, problemType}) => ({viewId, problemType,
            generalLabels: [Ability.ProcedureExecution], supportedLabels: [Ability.ProcedureExecution], schema: {},
            spec: {viewId, generalLabels: [Ability.ProcedureExecution]},
            module: {id: viewId, relativePath: viewId, absolutePath: resolve(projectRoot, 'src/visuals/views', viewId), category: null}}));
        const options = {projectRoot, datasetDir: resolve(projectRoot, 'out/dataset-ccss'), specName: 'ccss',
            targets: [{id: 'target', labels: [Area.StatisticalVariable, Ability.ProcedureExecution]}],
            generators, views, generatedSplits: ['train' as const], rendererEnvironment: 'canonical'};
        try {
            const dependency = 'https://example.test/ontology-v1.tgz';
            write('package.json', JSON.stringify({dependencies: {'edugraph-ts': dependency}}));
            write('package-lock.json', JSON.stringify({packages: {'node_modules/edugraph-ts': {
                version: '1.0.0', resolved: dependency, integrity: 'sha512-v1'}}}));
            for (const {generatorId, viewId} of models) {
                write(`src/generators/${generatorId}/spec.ts`, 'export const spec = {};');
                write(`src/generators/${generatorId}/generator.ts`, 'export const generator = {};');
                write(`src/visuals/views/${viewId}/spec.ts`, 'export const spec = {};');
                write(`src/visuals/views/${viewId}/view.tsx`, 'export const view = {};');
            }
            const previous = buildDatasetManifest(options);
            const lookup = problemIdentity.problemIdentityVersion;
            const policy = vi.spyOn(problemIdentity, 'problemIdentityVersion').mockImplementation(type =>
                type === 'MeasurementLinePlotFractionProblem' ? 'revised-projection' : lookup(type));
            let current: DatasetManifestBuild;
            try {current = buildDatasetManifest(options);} finally {policy.mockRestore();}
            const beakerPair = 'beakers#beaker-view', otherPair = 'lengths#length-view';
            expect(previous.dependency_graph.nodes[`pair:${beakerPair}`].input_hash).toBe(digestIdentity({
                pipeline: 'canonical-final-annotations-v1:beaker-observation-multiset-v1', renderer: 'canonical', pair: beakerPair
            }));
            expect(current.dependency_graph.nodes[`pair:${beakerPair}`].input_hash)
                .not.toBe(previous.dependency_graph.nodes[`pair:${beakerPair}`].input_hash);
            expect(current.entries[otherPair]).toEqual(previous.entries[otherPair]);
            expect(current.dependency_graph.nodes[`pair:${otherPair}`]).toEqual(previous.dependency_graph.nodes[`pair:${otherPair}`]);
            expect(current.dependency_graph.nodes[`pair:${otherPair}`].input_hash).toBe(digestIdentity({
                pipeline: 'canonical-final-annotations-v1', renderer: 'canonical', pair: otherPair
            }));
            expect(current.dependency_graph.matching_index).toEqual(previous.dependency_graph.matching_index);
            const delta = planDependencyDelta(previous.dependency_graph, current.dependency_graph);
            expect(affectedDatasetPairKeys(delta, current, manifest({dependency_graph: previous.dependency_graph,
                entries: previous.entries}))).toEqual([beakerPair]);
        } finally {rmSync(projectRoot, {recursive: true, force: true});}
    });

    it.each(['generator', 'view'] as const)('tracks %s inference source and output semantics without matching on outputs', role => {
        const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-inference-identity-'));
        const datasetDir = resolve(projectRoot, 'out/dataset-ccss');
        const dependency = 'https://example.test/ontology-v1.tgz';
        const write = (file: string, content: string) => {
            const target = resolve(projectRoot, file);
            mkdirSync(resolve(target, '..'), {recursive: true});
            writeFileSync(target, content);
        };
        const generatorDir = resolve(projectRoot, 'src/generators/demo');
        const viewDir = resolve(projectRoot, 'src/visuals/views/demo-view');
        const output = Scope.MultipleDigitLargestOperand;
        const replacement = Scope.SingleDigitLargestOperand;
        const infer = () => {throw new Error('Identity discovery must not execute inference.');};
        const target = {id: 'target', labels: [Area.Addition, Ability.ProcedureExecution]};
        const generator = {
            generatorId: 'demo', generalLabels: [Area.Addition], labels: [Area.Addition],
            problemType: 'ArithmeticPairProblem', schema: {},
            spec: {generatorId: 'demo', generalLabels: [Area.Addition],
                ...(role === 'generator' ? {inferredLabels: [{produces: [output], infer}]} : {})},
            module: {id: 'demo', relativePath: 'demo', absolutePath: generatorDir, category: null}
        };
        const view = {
            viewId: 'demo-view', generalLabels: [Ability.ProcedureExecution],
            supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem', schema: {},
            spec: {viewId: 'demo-view', generalLabels: [Ability.ProcedureExecution],
                ...(role === 'view' ? {inferredLabels: [{produces: [output], infer}]} : {})},
            module: {id: 'demo-view', relativePath: 'demo-view', absolutePath: viewDir, category: null}
        };
        const specPath = role === 'generator' ? 'src/generators/demo/spec.ts' : 'src/visuals/views/demo-view/spec.ts';
        const helperImport = role === 'generator' ? '../../lib/inference-helper.ts' : '../../../lib/inference-helper.ts';
        const ownerNode = role === 'generator' ? 'generator:demo' : 'view:demo-view';
        const capabilityNode = role === 'generator' ? 'generator-capability:demo' : 'view-capability:demo-view';
        const matchNode = 'match:ccss:target#demo#demo-view';
        const options = {projectRoot, datasetDir, specName: 'ccss', targets: [target],
            generators: [generator], views: [view], generatedSplits: ['train' as const], rendererEnvironment: 'canonical'};
        const build = () => buildDatasetManifest(options);
        try {
            write('package.json', JSON.stringify({dependencies: {'edugraph-ts': dependency}}));
            write('package-lock.json', JSON.stringify({packages: {'node_modules/edugraph-ts': {
                version: '1.0.0', resolved: dependency, integrity: 'sha512-v1'}}}));
            write('src/generators/demo/spec.ts', 'export const spec = {};');
            write('src/generators/demo/generator.ts', 'export const generator = {};');
            write('src/visuals/views/demo-view/spec.ts', 'export const spec = {};');
            write('src/visuals/views/demo-view/view.tsx', 'export const view = {};');
            write(specPath, `export const spec = {inferredLabels: [{produces: [${JSON.stringify(output)}], infer: () => []}]};`);
            const initial = build();
            // The fixture is no Git repository: the observation is absent, the machinery baseline is not.
            expect(initial.development_observation).toBeNull();
            expect(initial.pipeline_machinery?.sha256).toMatch(/^[0-9a-f]{64}$/);
            const tuple = matchTargets([target], [generator], [view]).tuples[0];
            expect(tuple).toBeDefined();
            expect(matchTargets([{...target, labels: [...target.labels, output]}], [generator], [view]).tuples).toEqual([]);
            expect(initial.dependency_graph.nodes[ownerNode].dependencies).toContain('ontology:MultipleDigitLargestOperand');
            expect(initial.dependency_graph.nodes[capabilityNode].dependencies).not.toContain('ontology:MultipleDigitLargestOperand');
            expect(tuple.plan.generatorLabels).not.toContain(output);
            expect(tuple.plan.viewLabels).not.toContain(output);

            write(specPath, `export const spec = {inferredLabels: [{produces: [${JSON.stringify(output)}], infer: () => [${JSON.stringify(output)}]}]};`);
            const lambdaChanged = build();
            expect(planDependencyDelta(initial.dependency_graph, lambdaChanged.dependency_graph).affected_nodes).toContain('pair:demo#demo-view');
            expect(lambdaChanged.dependency_graph.matching_index!.generation_plans_by_target)
                .toEqual(initial.dependency_graph.matching_index!.generation_plans_by_target);

            write('src/lib/inference-helper.ts', `export const infer = () => [];`);
            write(specPath, `import {infer} from '${helperImport}'; export const spec = {inferredLabels: [{produces: [${JSON.stringify(output)}], infer}]};`);
            const imported = build();
            expect(imported.dependency_graph.nodes[ownerNode].dependencies).toContain('source:src/lib/inference-helper.ts');
            write('src/lib/inference-helper.ts', `export const infer = () => [${JSON.stringify(output)}];`);
            const helperChanged = build();
            expect(planDependencyDelta(imported.dependency_graph, helperChanged.dependency_graph).affected_nodes).toContain('pair:demo#demo-view');

            const ontologyChanged = structuredClone(helperChanged.dependency_graph);
            ontologyChanged.nodes['ontology:MultipleDigitLargestOperand'].input_hash = 'changed-output-eligibility';
            const semanticDelta = planDependencyDelta(helperChanged.dependency_graph, ontologyChanged);
            expect(semanticDelta.affected_nodes).toContain(ownerNode);
            expect(semanticDelta.affected_nodes).toContain('pair:demo#demo-view');
            expect(semanticDelta.affected_nodes).not.toContain(capabilityNode);
            expect(semanticDelta.affected_nodes).not.toContain(matchNode);

            const ownerSpec = role === 'generator' ? generator.spec : view.spec;
            ownerSpec.inferredLabels = [{produces: [replacement], infer}];
            const outputsChanged = build();
            expect(planDependencyDelta(helperChanged.dependency_graph, outputsChanged.dependency_graph).affected_nodes)
                .toContain('pair:demo#demo-view');
            expect(outputsChanged.dependency_graph.nodes[ownerNode].dependencies).toContain('ontology:SingleDigitLargestOperand');
            expect(outputsChanged.dependency_graph.nodes[ownerNode].dependencies).not.toContain('ontology:MultipleDigitLargestOperand');
            expect(outputsChanged.dependency_graph.nodes[capabilityNode]).toEqual(helperChanged.dependency_graph.nodes[capabilityNode]);
            expect(outputsChanged.dependency_graph.matching_index!.generation_plans_by_target)
                .toEqual(helperChanged.dependency_graph.matching_index!.generation_plans_by_target);
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });

    it('regenerates retired-label rows without hiding artifacts or invalidating valid sibling pairs', () => {
        const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-retired-labels-'));
        const datasetDir = resolve(projectRoot, 'out', 'dataset-ccss');
        const generatorDir = resolve(projectRoot, 'src', 'generators', 'demo');
        const viewsRoot = resolve(projectRoot, 'src', 'visuals', 'views');
        const ontologyDependency = 'https://example.test/ontology-v1.tgz';
        const retiredName = 'RetiredExpressionForManifestTest';
        const retiredIri = `http://edugraph.io/edu/${retiredName}`;
        const labels = [Area.Addition, Ability.ProcedureExecution];
        const row = (view: string, instance: number, rowLabels: string[]) => ({
            file_name: `${view}/sample-${instance}.png`,
            sample_key: `target#demo#${view}#train#question#inst:${instance}`,
            generator: 'demo', view, target_id: 'target',
            content_fingerprint: `content-${view}-${instance}`,
            task_fingerprint: `task-${view}-${instance}`,
            labels: rowLabels,
            target_associations: [{spec: 'ccss', target_id: 'target'}]
        });
        const rows = [
            row('affected-view', 0, ['Addition', 'ProcedureExecution']),
            row('affected-view', 1, [...labels, retiredName]),
            row('affected-view', 2, [...labels, retiredIri]),
            row('valid-view', 0, labels)
        ];
        const fileContents = () => Object.fromEntries(readdirSync(projectRoot, {recursive: true, encoding: 'utf8'})
            .filter(path => statSync(resolve(projectRoot, path)).isFile())
            .sort().map(path => [path, readFileSync(resolve(projectRoot, path)).toString('base64')]));

        try {
            const fixtureFiles = {
                'package.json': JSON.stringify({dependencies: {'edugraph-ts': ontologyDependency}}),
                'package-lock.json': JSON.stringify({packages: {
                    'node_modules/edugraph-ts': {
                        version: '1.0.0', resolved: ontologyDependency, integrity: 'sha512-v1'
                    }
                }}),
                'src/generators/demo/spec.ts': 'export const spec = {};',
                'src/visuals/views/affected-view/spec.ts': 'export const spec = {};',
                'src/visuals/views/valid-view/spec.ts': 'export const spec = {};',
                'src/visuals/views/affected-view/checklist.md': 'affected checklist',
                'src/visuals/views/valid-view/checklist.md': 'valid checklist',
                'src/visuals/views/checklist.md': 'central checklist',
                'src/validation/vqa/system-instruction.md': 'validation policy',
                'src/lib/vqa-policy.ts': 'export const policy = 1;',
                'cache/vqa/dataset-ccss/demo.jsonl': '{"existing":"validation record"}\n'
            };
            for (const [path, content] of Object.entries(fixtureFiles)) {
                const absolutePath = resolve(projectRoot, path);
                mkdirSync(resolve(absolutePath, '..'), {recursive: true});
                writeFileSync(absolutePath, content);
            }
            const transaction = beginDatasetStoreTransaction(datasetDir, {
                fullDataset: true, generatorIds: ['demo']
            }, 'retired-label-fixture');
            for (const sample of rows) {
                const image = resolve(transaction.stagingDir, 'train', sample.file_name);
                mkdirSync(resolve(image, '..'), {recursive: true});
                writeFileSync(image, `png-${sample.sample_key}`);
            }
            writeFileSync(resolve(transaction.stagingDir, 'train', 'metadata.jsonl'),
                `${rows.map(sample => JSON.stringify(sample)).join('\n')}\n`);
            transaction.commit(null);

            const snapshot = readDatasetSnapshot(datasetDir);
            const options: Parameters<typeof buildDatasetManifest>[0] = {
                projectRoot, datasetDir, specName: 'ccss', generatedSplits: ['train'],
                rendererEnvironment: 'canonical', targets: [{id: 'target', labels}],
                generators: [{
                    generatorId: 'demo', generalLabels: [Area.Addition], labels: [Area.Addition],
                    problemType: 'ArithmeticPairProblem', spec: {}, schema: {},
                    module: {id: 'demo', relativePath: 'demo', absolutePath: generatorDir, category: null}
                }],
                views: ['affected-view', 'valid-view'].map(viewId => ({
                    viewId, generalLabels: [Ability.ProcedureExecution],
                    supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem',
                    spec: {viewId, generalLabels: [Ability.ProcedureExecution]}, schema: {},
                    module: {id: viewId, relativePath: viewId, absolutePath: resolve(viewsRoot, viewId), category: null}
                }))
            };
            // Establish prior image/VQA identities with recognized labels, while the
            // actual persisted rows retain both forms of the retired descriptor.
            const baseline = buildDatasetManifest({...options, datasetSnapshot: {
                ...snapshot, rows: split => snapshot.rows(split).map(sample => ({...sample, labels}))
            }});
            const beforeFiles = fileContents();
            const counters = createWorkCounters();
            const current = buildDatasetManifest({...options,
                reuseImageIdentityFrom: baseline.dependency_graph, counters,
                datasetSnapshot: {...snapshot, imageIdentity: () => {
                    throw new Error('Cached image identity should be reused.');
                }}
            });
            const previous = manifest({entries: baseline.entries, dependency_graph: baseline.dependency_graph});
            const plan = planDependencyDelta(baseline.dependency_graph, current.dependency_graph);
            expect(affectedDatasetPairKeys(plan, current, previous)).toEqual(['demo#affected-view']);
            expect(counters.get('vqa.graph_key_recomputes')).toBe(2);

            for (const sample of rows) {
                const imageId = `image:${sample.sample_key}`;
                const image = current.dependency_graph.nodes[imageId];
                const before = baseline.dependency_graph.nodes[imageId];
                expect(image.input_hash).toBe(before.input_hash);
                expect(image.output).toEqual(before.output);
                expect(current.entries[`demo#${sample.view}`].render_nodes).toContain(imageId);
                expect(current.dependency_graph.nodes['asset-index:ccss:target'].dependencies).toContain(imageId);
                expect(current.dependency_graph.nodes[`shard:demo#${sample.view}#train`].dependencies).toContain(imageId);
            }
            for (const sample of rows.slice(1, 3)) {
                expect(current.dependency_graph.nodes[`image:${sample.sample_key}`].dependencies)
                    .toContain(`ontology:${retiredName}`);
                expect(plan.affected_nodes).toContain(`image:${sample.sample_key}`);
                expect(dependencyGraphVqaCacheKey(current.dependency_graph, sample.sample_key)).toBeNull();
                expect(current.entries['demo#affected-view'].execution_nodes).not.toContain(`vqa:${sample.sample_key}`);
            }
            expect(Object.keys(current.dependency_graph.nodes).filter(id => id.includes(retiredName)))
                .toEqual([`ontology:${retiredName}`]);
            for (const sample of [rows[0], rows[3]]) {
                expect(dependencyGraphVqaCacheKey(current.dependency_graph, sample.sample_key))
                    .toBe(dependencyGraphVqaCacheKey(baseline.dependency_graph, sample.sample_key));
            }
            expect(current.entries['demo#affected-view'].sample_counts).toEqual({train: 3, val: 0});
            expect(current.entries['demo#valid-view'].sample_counts).toEqual({train: 1, val: 0});
            expect(current.entries['demo#affected-view'].validation_nodes).toEqual([`vqa:${rows[0].sample_key}`]);
            expect(current.entries['demo#valid-view'].execution_nodes.every(id => plan.reuse_nodes.includes(id))).toBe(true);
            expect(() => assertDatasetGenerationScope(previous, current, {
                fullDataset: false, generatorIds: ['demo'], viewIds: ['valid-view']
            })).toThrow('first is demo#affected-view');
            expect(() => assertDatasetGenerationScope(previous, current, {
                fullDataset: false, generatorIds: ['demo'], viewIds: ['affected-view']
            })).not.toThrow();
            expect(fileContents()).toEqual(beforeFiles);
            expect(snapshot.rows('train').map(sample => sample.labels)).toEqual(rows.map(sample => sample.labels));
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });

    it('builds every artifact kind and hashes overlapping source inputs once', async () => {
        const projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-manifest-build-'));
        const datasetDir = resolve(projectRoot, 'out', 'dataset-ccss');
        const generatorDir = resolve(projectRoot, 'src', 'generators', 'demo');
        const viewDir = resolve(projectRoot, 'src', 'visuals', 'views', 'demo-view');
        mkdirSync(generatorDir, {recursive: true});
        mkdirSync(viewDir, {recursive: true});
        mkdirSync(resolve(projectRoot, 'src', 'validation', 'vqa'), {recursive: true});
        mkdirSync(resolve(projectRoot, 'src', 'lib'), {recursive: true});
        const ontologyDependency = 'https://example.test/ontology-v1.tgz';
        writeFileSync(resolve(projectRoot, 'package.json'), JSON.stringify({
            dependencies: {'edugraph-ts': ontologyDependency}
        }));
        writeFileSync(resolve(projectRoot, 'package-lock.json'), JSON.stringify({
            packages: {
                'node_modules/edugraph-ts': {
                    version: '1.0.0',
                    resolved: ontologyDependency,
                    integrity: 'sha512-v1'
                }
            }
        }));
        writeFileSync(resolve(generatorDir, 'spec.ts'), 'generator-source');
        writeFileSync(resolve(viewDir, 'spec.ts'), 'view-source');
        writeFileSync(resolve(viewDir, 'checklist.md'), 'leaf-checklist');
        writeFileSync(
            resolve(projectRoot, 'src', 'validation', 'vqa', 'system-instruction.md'),
            'validation policy'
        );
        writeFileSync(resolve(projectRoot, 'src', 'lib', 'vqa-policy.ts'), 'policy code');
        mkdirSync(resolve(projectRoot, 'src', 'visuals', 'views'), {recursive: true});
        writeFileSync(resolve(projectRoot, 'src', 'visuals', 'views', 'checklist.md'), 'root-checklist');
        const imageName = 'demo/sample.png';
        const dataset = beginDatasetStoreTransaction(datasetDir, {
            fullDataset: true,
            generatorIds: ['demo']
        }, 'manifest-fixture');
        mkdirSync(resolve(dataset.stagingDir, 'train', 'demo'), {recursive: true});
        writeFileSync(resolve(dataset.stagingDir, 'train', imageName), 'png-bytes');
        writeFileSync(resolve(dataset.stagingDir, 'train', 'metadata.jsonl'), `${JSON.stringify({
            file_name: imageName,
            sample_key: 'target#demo#demo-view#train#question#inst:0',
            generator: 'demo',
            view: 'demo-view',
            target_id: 'target',
            content_fingerprint: 'content',
            task_fingerprint: 'task',
            labels: [
                'http://edugraph.io/edu/Addition',
                'http://edugraph.io/edu/ProcedureExecution'
            ],
            target_associations: [{spec: 'ccss', target_id: 'target'}]
        })}\n`);
        dataset.commit(null);

        const generator = {
            generatorId: 'demo',
            generalLabels: ['http://edugraph.io/edu/Addition'],
            labels: ['http://edugraph.io/edu/Addition'],
            problemType: 'ArithmeticPairProblem',
            module: {
                id: 'demo',
                relativePath: 'demo',
                absolutePath: generatorDir,
                category: null
            },
            spec: {},
            generator: {}
        } as any;
        const view = {
            viewId: 'demo-view',
            generalLabels: ['http://edugraph.io/edu/ProcedureExecution'],
            supportedLabels: ['http://edugraph.io/edu/ProcedureExecution'],
            problemType: 'ArithmeticPairProblem',
            module: {
                id: 'demo-view',
                relativePath: 'demo-view',
                absolutePath: viewDir,
                category: null
            },
            spec: {},
            schema: {}
        } as any;
        const target = {
            id: 'target',
            labels: [
                'http://edugraph.io/edu/Addition',
                'http://edugraph.io/edu/ProcedureExecution'
            ]
        };

        try {
            const tuples = matchTargets([target], [generator], [view]).tuples;
            const graphInput = {
                projectRoot,
                specName: 'ccss',
                targets: [target],
                generators: [generator],
                views: [view],
                rendererEnvironment: 'canonical',
                tuples
            };
            const manifestInput = {...graphInput, datasetDir, generatedSplits: ['train' as const]};
            const result = buildDatasetManifest(manifestInput);
            const planned = buildGenerationGraph(graphInput);
            const empty = buildDatasetManifest({...manifestInput, datasetSnapshot: emptyDatasetSnapshot(datasetDir)});
            expect(planned).toEqual(empty.dependency_graph);
            expect(planned).not.toEqual(result.dependency_graph);
            await expect(`${JSON.stringify(result.dependency_graph, null, 2)}\n`)
                .toMatchFileSnapshot('./fixtures/dataset-manifest.graph.json');
            const kinds = new Set(Object.values(result.dependency_graph.nodes).map(node => node.kind));
            expect(kinds).toEqual(new Set(DEPENDENCY_NODE_KINDS));
            const {manifest: published, executionPlan} = createDatasetManifest({
                projectRoot,
                specName: 'ccss',
                build: result,
                scope: {fullDataset: true, generatorIds: []},
                previous: null
            });
            const publication = beginDatasetStoreTransaction(datasetDir, {fullDataset: false, generatorIds: []});
            try {
                publication.commit(published, executionPlan);
            } finally {
                publication.rollback();
            }
            const stored = readDatasetSnapshot(datasetDir).buildManifest as DatasetManifest;
            expect(stored.schema_version).toBe(10);
            expect(stored).not.toHaveProperty('last_execution');
            expect(stored.entries['demo#demo-view']).not.toHaveProperty('input_hash');
            expect(stored.entries['demo#demo-view']).not.toHaveProperty('content_hash');
            expect(readDatasetExecutionPlan(datasetDir)).toEqual(executionPlan);

            const logPath = resolve(projectRoot, 'out', '.dataset-store', 'dataset-ccss', 'generations',
                readDatasetSnapshot(datasetDir).generationId!, 'execution.json');
            const log = readFileSync(logPath);
            rmSync(logPath);
            expect(() => readDatasetSnapshot(datasetDir)).toThrow('missing or incomplete execution log');
            for (const replacesCompleteDataset of [true, false]) {
                expect(resolveDatasetGenerationBaseline(datasetDir, replacesCompleteDataset).previousManifest)
                    .toEqual(stored);
            }
            writeFileSync(logPath, log);
            expect(result.entries['demo#demo-view'].sample_counts).toEqual({train: 1, val: 0});
            expect(result.entries['demo#demo-view'].execution_nodes).toEqual(expect.arrayContaining([
                'pair:demo#demo-view',
                'image:target#demo#demo-view#train#question#inst:0',
                'vqa:target#demo#demo-view#train#question#inst:0',
                'shard:demo#demo-view#train'
            ]));
            expect(result.source_stats.files_read).toBeGreaterThan(0);
            expect(result.source_stats.files_read).toBeLessThanOrEqual(
                Object.values(result.dependency_graph.nodes).filter(node => node.kind === 'source-file').length
            );

            const sampleKey = 'target#demo#demo-view#train#question#inst:0';
            const imageNode = result.dependency_graph.nodes[`image:${sampleKey}`];
            const vqaNode = result.dependency_graph.nodes[`vqa:${sampleKey}`];
            const matchNodeId = 'match:ccss:target#demo#demo-view';
            expect(result.dependency_graph.nodes[matchNodeId].dependencies).toEqual([
                'module-pair:demo#demo-view',
                'target-capability:ccss:target'
            ]);
            expect(result.dependency_graph.nodes['pair:demo#demo-view'].dependencies)
                .toContain(matchNodeId);
            expect(result.dependency_graph.matching_index!.generation_plans_by_target.target['demo#demo-view'])
                .toEqual(tuples[0].plan);
            expect(result.dependency_graph.nodes['generator-capability:demo'].dependencies)
                .toContain('source:src/generators/demo/spec.ts');
            expect(result.dependency_graph.nodes['view-capability:demo-view'].dependencies)
                .toContain('source:src/visuals/views/demo-view/spec.ts');
            expect(imageNode.dependencies).toEqual(expect.arrayContaining([
                'pair:demo#demo-view',
                matchNodeId
            ]));
            const expectedVqaKey = buildVqaValidationContext(
                imageNode.output!.content_hash,
                [
                    resolve(projectRoot, 'src', 'visuals', 'views', 'checklist.md'),
                    resolve(viewDir, 'checklist.md')
                ],
                target.labels,
                result.dependency_graph.nodes['validation-policy:vqa'].input_hash
            ).validationCacheKey;
            expect(dependencyGraphVqaCacheKey(result.dependency_graph, sampleKey))
                .toBe(expectedVqaKey);
            expect(vqaNode.dependencies).toEqual(expect.arrayContaining([
                `image:${sampleKey}`,
                'validation-policy:vqa',
                'ontology-definition:Addition',
                'ontology-definition:ProcedureExecution'
            ]));

            const rebuiltCounters = createWorkCounters();
            const rebuilt = buildDatasetManifest({
                projectRoot,
                datasetDir,
                specName: 'ccss',
                targets: [target],
                generators: [generator],
                views: [view],
                generatedSplits: ['train'],
                rendererEnvironment: 'canonical',
                tuples,
                counters: rebuiltCounters
            });
            expect(dependencyGraphVqaCacheKey(rebuilt.dependency_graph, sampleKey))
                .toBe(expectedVqaKey);
            expect(rebuiltCounters.get('vqa.graph_key_recomputes')).toBe(1);
            expect(rebuiltCounters.get('vqa.validation_contexts')).toBe(1);

            const secondTarget = {...target, id: 'target-2'};
            const orderedTargets = buildDatasetManifest({
                projectRoot,
                datasetDir,
                specName: 'ccss',
                targets: [target, secondTarget],
                generators: [generator],
                views: [view],
                generatedSplits: ['train'],
                rendererEnvironment: 'canonical',
                tuples: matchTargets([target, secondTarget], [generator], [view]).tuples
            });
            const reversedTargets = buildDatasetManifest({
                projectRoot,
                datasetDir,
                specName: 'ccss',
                targets: [target, secondTarget],
                generators: [generator],
                views: [view],
                generatedSplits: ['train'],
                rendererEnvironment: 'canonical',
                tuples: matchTargets([secondTarget, target], [generator], [view]).tuples
            });
            expect(orderedTargets.dependency_graph).toEqual(reversedTargets.dependency_graph);

            writeFileSync(resolve(viewDir, 'checklist.md'), 'changed-leaf-checklist');
            const changed = buildDatasetManifest({
                projectRoot,
                datasetDir,
                specName: 'ccss',
                targets: [target],
                generators: [generator],
                views: [view],
                generatedSplits: ['train'],
                rendererEnvironment: 'canonical',
                tuples
            });
            const checklistPlan = planDependencyDelta(
                result.dependency_graph,
                changed.dependency_graph
            );
            expect(checklistPlan.affected_nodes).toContain(`vqa:${sampleKey}`);
            expect(checklistPlan.affected_nodes).not.toContain(`image:${sampleKey}`);
            expect(dependencyGraphVqaCacheKey(changed.dependency_graph, sampleKey))
                .not.toBe(expectedVqaKey);

            writeFileSync(
                resolve(projectRoot, 'src', 'validation', 'vqa', 'system-instruction.md'),
                'changed validation policy'
            );
            const changedPolicy = buildDatasetManifest({
                projectRoot,
                datasetDir,
                specName: 'ccss',
                targets: [target],
                generators: [generator],
                views: [view],
                generatedSplits: ['train'],
                rendererEnvironment: 'canonical',
                tuples
            });
            const policyPlan = planDependencyDelta(
                changed.dependency_graph,
                changedPolicy.dependency_graph
            );
            expect(policyPlan.affected_nodes).toContain(`vqa:${sampleKey}`);
            expect(policyPlan.affected_nodes).not.toContain(`image:${sampleKey}`);
            expect(dependencyGraphVqaCacheKey(changedPolicy.dependency_graph, sampleKey))
                .not.toBe(dependencyGraphVqaCacheKey(changed.dependency_graph, sampleKey));

            const variantGenerator = {...generator,
                schema: {numberKind: [Scope.IntegerNumbers, Scope.FractionNumbers]},
                labels: [...generator.labels, Scope.IntegerNumbers, Scope.FractionNumbers]};
            const wholeView = {...view, spec: {compatibility: [{id: 'whole-only',
                dependencies: [{scope: 'generator', label: Scope.IntegerNumbers}, {scope: 'target', label: Scope.SingleFrameOfReference}],
                predicate: (labels: {has(scope: 'generator', label: string): boolean}) => labels.has('generator', Scope.IntegerNumbers)}]}};
            const options = {projectRoot, datasetDir, specName: 'ccss', targets: [target], generators: [variantGenerator],
                generatedSplits: ['train'] as const, rendererEnvironment: 'canonical'};
            const broad = buildDatasetManifest({...options, generatedSplits: ['train'], views: [view]});
            const narrow = buildDatasetManifest({...options, generatedSplits: ['train'], views: [wholeView]});
            expect(Object.keys(broad.entries)).toEqual(Object.keys(narrow.entries));
            expect(broad.dependency_graph.nodes[matchNodeId].input_hash).not.toBe(narrow.dependency_graph.nodes[matchNodeId].input_hash);
            expect(planDependencyDelta(broad.dependency_graph, narrow.dependency_graph).affected_nodes).toContain('pair:demo#demo-view');
            expect(narrow.dependency_graph.nodes['view-capability:demo-view'].dependencies)
                .toContain('ontology:SingleFrameOfReference');
            const changedOntology = structuredClone(narrow.dependency_graph);
            changedOntology.nodes['ontology:SingleFrameOfReference'].input_hash = 'changed-query-semantics';
            expect(planDependencyDelta(narrow.dependency_graph, changedOntology).affected_nodes)
                .toEqual(expect.arrayContaining(['view-capability:demo-view', matchNodeId, 'pair:demo#demo-view']));

            const snapshot = readDatasetSnapshot(datasetDir);
            const provenance = buildDatasetManifest({...options, generatedSplits: ['train'], views: [wholeView],
                datasetSnapshot: {...snapshot, rows: split => snapshot.rows(split).map(row => ({...row,
                    generation_plan_hash: narrow.dependency_graph.matching_index!.generation_plans_by_target.target['demo#demo-view'].hash,
                    generation_replay: {sampleKey, seed: 123, attempt: 1},
                    prepared_view: {config: {}, randomState: 123}}))}});
            expect(provenance.dependency_graph.nodes[`image:${sampleKey}`].input_hash)
                .not.toBe(narrow.dependency_graph.nodes[`image:${sampleKey}`].input_hash);

            const helper = resolve(projectRoot, 'src/lib/spec-helper.ts');
            const types = resolve(projectRoot, 'src/lib/spec-types.ts');
            writeFileSync(helper, 'export const allowed = true;');
            writeFileSync(types, 'export interface SpecShape {allowed: boolean}');
            writeFileSync(resolve(generatorDir, 'spec.ts'), [
                "import {allowed} from '../../lib/spec-helper.ts';",
                "import type {SpecShape} from '../../lib/spec-types.ts';",
                'export const spec: SpecShape = {allowed};'
            ].join('\n'));
            writeFileSync(resolve(viewDir, 'view.tsx'), 'export const render = 1;');
            const sourceBaseline = buildDatasetManifest({...options, generatedSplits: ['train'], views: [view]});
            expect(sourceBaseline.dependency_graph.nodes['generator-capability:demo'].dependencies)
                .toContain('source:src/lib/spec-helper.ts');
            expect(sourceBaseline.dependency_graph.nodes['source:src/lib/spec-types.ts']).toBeUndefined();
            writeFileSync(types, 'export interface SpecShape {allowed: boolean; details?: string}');
            const typesChanged = buildDatasetManifest({...options, generatedSplits: ['train'], views: [view]});
            expect(typesChanged.dependency_graph).toEqual(sourceBaseline.dependency_graph);
            writeFileSync(helper, 'export const allowed = false;');
            const helperChanged = buildDatasetManifest({...options, generatedSplits: ['train'], views: [view]});
            const helperDelta = planDependencyDelta(sourceBaseline.dependency_graph, helperChanged.dependency_graph);
            expect(helperDelta.affected_nodes).toContain('generator-capability:demo');
            expect(helperDelta.affected_nodes).toContain(matchNodeId);
            writeFileSync(resolve(viewDir, 'view.tsx'), 'export const render = 2;');
            const rendererChanged = buildDatasetManifest({...options, generatedSplits: ['train'], views: [view]});
            const rendererDelta = planDependencyDelta(helperChanged.dependency_graph, rendererChanged.dependency_graph);
            expect(rendererDelta.affected_nodes).toContain('pair:demo#demo-view');
            expect(rendererDelta.affected_nodes).not.toContain('view-capability:demo-view');
            expect(rendererDelta.affected_nodes).not.toContain(matchNodeId);
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });
});
