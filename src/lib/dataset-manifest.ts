import {problemIdentityVersion} from '../types/problem-identity.ts';
import {existsSync, readFileSync} from 'node:fs';
import {basename, relative, resolve} from 'node:path';
import {
    MatchTuple,
    SampleSplit,
    SPLIT_DIRS
} from './generation.ts';
import type {GeneratorModelDescriptor, ViewModelDescriptor} from './model-catalog.ts';
import {
    buildCompatibleModulePairIndex,
    buildDependencyMatchingIndex,
    createCapabilityHashCache,
    generatorCapabilityNodeId,
    generatorMatchingOntologyLabels,
    matchTargets,
    matchingPolicyInputHash,
    matchingPolicyNodeId,
    matchTupleNodeId,
    modulePairKey,
    modulePairNodeId,
    targetCapabilityNodeId,
    viewCapabilityNodeId,
    viewMatchingOntologyLabels,
    type CompatibleModulePairIndex
} from './matching.ts';
import {CompetencyTarget} from '../types/ml-engine.ts';
import {bundledContext} from 'edugraph-ts';
import {currentRendererEnvironment} from './render-environment.ts';
import {
    SourceContentIndex,
    digestFile,
    digestIdentity,
    radixSortUtf8,
    type SourceContentIndexStats
} from './content-identity.ts';
import {
    DEPENDENCY_GRAPH_SCHEMA_VERSION,
    DEPENDENCY_PLANNER_EPOCH,
    createDependencyGraphSnapshot,
    generationPlanDependencyHash,
    explainAffectedNode,
    planDependencyDelta,
    type DependencyDeltaPlan,
    type DependencyGraphSnapshot,
    type DependencyNode
} from './dependency-planner.ts';
import {
    emptyDatasetSnapshot,
    readDatasetSnapshot,
    type DatasetSnapshot,
    type DatasetSnapshotReadOptions
} from './dataset-store.ts';
import {
    OntologySemanticIndex,
    buildOntologySemanticSnapshot,
    type OntologySemanticSnapshot
} from './external-semantics.ts';
import {resolveOntologyProvenance} from './coverage-identity.ts';
import {createVqaValidationContextResolver} from './vqa-cache.ts';
import {
    validationPolicyInputHash,
    validationPolicySourcePaths
} from './vqa-policy.ts';
import type {WorkCounters} from './work-counters.ts';
import {
    captureDevelopmentInputObservation,
    capturePipelineMachinery,
    observedRuntimeInertFiles,
    REBUILD_HINT,
    type DevelopmentInputObservation,
    type PipelineMachineryBaseline
} from './development-observation.ts';
import {ModelSourceIndex} from './model-source-index.ts';
import {PROBLEM_TYPES_PATH} from './type-parser.ts';

export const DATASET_MANIFEST_SCHEMA_VERSION = 10;
const GENERATION_PIPELINE_VERSION = 'canonical-final-annotations-v1';

export interface DatasetManifestEntry {
    generator: string;
    view: string;
    renderer_environment: string;
    sample_counts: Record<SampleSplit, number>;
    generated_splits: SampleSplit[];
    /** Pair, shard, image, and VQA nodes owned by this execution unit. */
    execution_nodes: string[];
    /** Nodes whose invalidation requires regenerating this pair's pixels. */
    render_nodes: string[];
    /** Nodes whose invalidation requires semantic validation but not rendering. */
    validation_nodes: string[];
}

export interface DatasetManifest {
    schema_version: number;
    planner_epoch: number;
    complete: true;
    spec: string;
    ontology_dependency: string;
    ontology_provenance_hash: string;
    generated_at: string;
    /** Non-authoritative Git-assisted shortcut for exact development no-ops. */
    development_observation?: DevelopmentInputObservation;
    /** Advisory machinery baseline for development runs; recorded even when Git is unavailable. */
    pipeline_machinery?: PipelineMachineryBaseline;
    dependency_graph: DependencyGraphSnapshot;
    entries: Record<string, DatasetManifestEntry>;
}

export interface DatasetManifestBuild {
    entries: Record<string, DatasetManifestEntry>;
    dependency_graph: DependencyGraphSnapshot;
    development_observation?: DevelopmentInputObservation | null;
    pipeline_machinery?: PipelineMachineryBaseline;
    /** In memory only: pairs that have dataset rows, so freshness can name rows no entry claims. */
    row_pair_keys?: readonly string[];
    /** In-memory watches to carry across a partial manifest merge. */
    runtimeInertSourcePaths?: readonly string[];
    source_stats: Readonly<SourceContentIndexStats>;
    ontology_semantics: {
        ontology_entities: number;
        ontology_relations: number;
        dependency?: string;
        provenance_hash?: string;
    };
}

export interface DatasetObservedSourcePlan {
    graph: DependencyGraphSnapshot;
    plan: DependencyDeltaPlan;
    pairKeys: string[];
    candidateNodes: string[];
}

/** Returns the graph-owned VQA cache identity for one structural sample. */
export function dependencyGraphVqaCacheKey(
    graph: DependencyGraphSnapshot,
    sampleKey: string
): string | null {
    const node = graph.nodes[nodeId('vqa', sampleKey)];
    return node?.kind === 'vqa-record' ? node.input_hash : null;
}

export interface ManifestUpdateScope {
    fullDataset: boolean;
    generatorIds: string[];
    viewIds?: string[];
    pairKeys?: string[];
}

interface DatasetManifestRow {
    file_name: string;
    sample_key: string;
    generator: string;
    view: string;
    target_id?: string;
    content_fingerprint: string;
    task_fingerprint: string;
    generation_plan_hash?: string;
    generation_replay?: unknown;
    prepared_view?: unknown;
    labels?: string[];
    target_associations?: Array<{spec: string; target_id: string}>;
    _split: SampleSplit;
}

const SOURCE_EXTENSIONS = new Set([
    '.cjs', '.css', '.html', '.js', '.json', '.jsx', '.md', '.mjs', '.ts', '.tsx',
    '.jpeg', '.jpg', '.png', '.svg', '.webp'
]);

function extension(path: string): string {
    const match = path.match(/(\.[^.\\/]+)$/);
    return match?.[1] ?? '';
}

function includeRenderSource(path: string): boolean {
    return SOURCE_EXTENSIONS.has(extension(path))
        && !path.endsWith('.test.ts')
        && !path.endsWith('.test.tsx')
        && basename(path) !== 'checklist.md';
}

function nodeId(kind: string, identity: string): string {
    return `${kind}:${identity}`;
}

function ontologyName(label: string): string {
    const prefix = 'http://edugraph.io/edu/';
    return label.startsWith(prefix) ? label.slice(prefix.length) : label;
}

function ontologyIri(label: string): string {
    return label.startsWith('http://edugraph.io/edu/')
        ? label
        : `http://edugraph.io/edu/${label}`;
}

export function datasetOntologyDependency(projectRoot: string): string {
    const packageJson = JSON.parse(readFileSync(resolve(projectRoot, 'package.json'), 'utf-8'));
    return packageJson.dependencies?.['edugraph-ts'] ?? 'unknown';
}

export function datasetOntologyProvenanceHash(projectRoot: string): string {
    return digestIdentity(resolveOntologyProvenance(projectRoot));
}

let verifiedOntologySemantics: {key: string; snapshot: OntologySemanticSnapshot} | null = null;

function currentOntologySemantics(projectRoot: string): OntologySemanticSnapshot {
    const provenance = resolveOntologyProvenance(projectRoot);
    const key = `${provenance.resolved}:${provenance.integrity}`;
    if (verifiedOntologySemantics?.key === key) return verifiedOntologySemantics.snapshot;
    const snapshot = buildOntologySemanticSnapshot({provenance});
    verifiedOntologySemantics = {key, snapshot};
    return snapshot;
}

function readDatasetRows(snapshot: Pick<DatasetSnapshot, 'rows'>): DatasetManifestRow[] {
    const rows: DatasetManifestRow[] = [];
    for (const split of Object.keys(SPLIT_DIRS) as SampleSplit[]) {
        rows.push(...snapshot.rows(split)
            .map(row => ({...row, _split: split}) as DatasetManifestRow));
    }
    return rows;
}

function addNode(nodes: Map<string, DependencyNode>, node: DependencyNode): void {
    const existing = nodes.get(node.id);
    if (existing && JSON.stringify(existing) !== JSON.stringify(node)) {
        throw new Error(`Conflicting definitions for dependency node ${node.id}.`);
    }
    nodes.set(node.id, node);
}

function sourceDependencies(
    nodes: Map<string, DependencyNode>,
    sourceIndex: SourceContentIndex,
    paths: readonly string[],
    include = includeRenderSource
): string[] {
    const identities = sourceIndex.identities(paths, {include});
    const ids: string[] = [];
    for (const identity of identities) {
        const id = nodeId('source', identity.path);
        ids.push(id);
        addNode(nodes, {
            id,
            kind: 'source-file',
            input_hash: identity.sha256,
            dependencies: [],
            output: {content_hash: identity.sha256, bytes: identity.bytes}
        });
    }
    return ids;
}

function targetIdsOf(row: DatasetManifestRow): string[] {
    return radixSortUtf8([...new Set([
        ...(row.target_id ? [row.target_id] : []),
        ...(row.target_associations ?? []).map(association => association.target_id)
    ])]);
}

/**
 * Patches recorded authored source bytes without reconstructing catalogs. It
 * is safe only for files already owned by the persisted model graph; semantic
 * capability changes are checked after loading the selected modules.
 */
export function planObservedDatasetSourceDelta(options: {
    projectRoot: string;
    previous: DatasetManifest;
    changedFiles: readonly string[];
    candidateNodes: readonly string[];
}): DatasetObservedSourcePlan | null {
    if (options.changedFiles.length === 0 || options.candidateNodes.length === 0) return null;
    const nodes = new Map(Object.entries(options.previous.dependency_graph.nodes));
    let patched = 0;
    for (const rawPath of options.changedFiles) {
        const path = rawPath.replaceAll('\\', '/');
        // A membership edit can create pairs outside the persisted matching index.
        if (path === PROBLEM_TYPES_PATH) return null;
        const id = nodeId('source', path);
        const previous = nodes.get(id);
        // Mixed owned/unowned deltas must take the complete planner path; a
        // partial patch may never conceal a simultaneous target/structure edit.
        if (!previous || previous.kind !== 'source-file') return null;
        const absolutePath = resolve(options.projectRoot, path);
        const digest = existsSync(absolutePath)
            ? digestFile(absolutePath)
            : {sha256: digestIdentity({missing: path}), bytes: 0};
        nodes.set(id, {
            ...previous,
            input_hash: digest.sha256,
            output: {content_hash: digest.sha256, bytes: digest.bytes}
        });
        patched++;
    }
    if (patched === 0 || patched !== options.changedFiles.length) return null;
    const graph = createDependencyGraphSnapshot(
        [...nodes.values()],
        DEPENDENCY_PLANNER_EPOCH,
        options.previous.dependency_graph.matching_index
    );
    const plan = planDependencyDelta(options.previous.dependency_graph, graph);
    const build: DatasetManifestBuild = {
        entries: options.previous.entries,
        dependency_graph: graph,
        source_stats: {directories_read: 0, files_read: patched, bytes_read: 0},
        ontology_semantics: {
            ontology_entities: 0,
            ontology_relations: 0,
            dependency: options.previous.ontology_dependency,
            provenance_hash: options.previous.ontology_provenance_hash
        }
    };
    return {
        graph,
        plan,
        pairKeys: affectedDatasetPairKeys(plan, build, options.previous),
        candidateNodes: radixSortUtf8([...new Set(options.candidateNodes)])
    };
}

/**
 * Replaces only selected pair subgraphs after an observed authored-source
 * delta. Matching postings remain authoritative because callers admit this
 * path only after selected capability identities compare equal.
 */
export function mergeObservedDatasetBuild(options: {
    projectRoot: string;
    specName: string;
    previous: DatasetManifest;
    observedGraph: DependencyGraphSnapshot;
    partial: DatasetManifestBuild;
    pairKeys: readonly string[];
    sourceIndex?: SourceContentIndex;
}): DatasetManifestBuild {
    const sourceIndex = options.sourceIndex ?? new SourceContentIndex(options.projectRoot);
    const selected = new Set(options.pairKeys);
    const oldOwned = new Set<string>();
    const oldImages = new Set<string>();
    for (const key of selected) {
        for (const id of options.previous.entries[key]?.execution_nodes ?? []) {
            oldOwned.add(id);
            if (id.startsWith('image:')) oldImages.add(id);
        }
    }
    // The observed graph already contains every changed authored-source hash,
    // including validation-only roots outside the rendered pair set. Starting
    // from the persisted graph would silently discard those observed changes.
    const nodes = new Map(Object.entries(options.observedGraph.nodes));
    for (const id of oldOwned) nodes.delete(id);

    const partialSpecial: DependencyNode[] = [];
    for (const node of Object.values(options.partial.dependency_graph.nodes)) {
        if (node.kind === 'asset-index-record' || node.kind === 'coverage-record') {
            partialSpecial.push(node);
            continue;
        }
        nodes.set(node.id, node);
    }
    for (const node of partialSpecial) {
        const previous = options.observedGraph.nodes[node.id];
        const retainedDependencies = previous?.dependencies.filter(dependency =>
            node.kind === 'coverage-record' || !oldImages.has(dependency)) ?? [];
        nodes.set(node.id, {
            ...node,
            dependencies: radixSortUtf8([...new Set([...retainedDependencies, ...node.dependencies])])
        });
    }

    const referenced = new Set<string>();
    for (const node of nodes.values()) {
        for (const dependency of node.dependencies) referenced.add(dependency);
    }
    for (const [id, node] of nodes) {
        if (node.kind === 'source-file' && !referenced.has(id)) nodes.delete(id);
    }

    const graph = createDependencyGraphSnapshot(
        [...nodes.values()],
        DEPENDENCY_PLANNER_EPOCH,
        options.observedGraph.matching_index
    );
    const entries = {...options.previous.entries};
    for (const key of selected) {
        const entry = options.partial.entries[key];
        if (entry) entries[key] = entry;
        else delete entries[key];
    }
    return {
        entries,
        dependency_graph: graph,
        pipeline_machinery: capturePipelineMachinery({
            projectRoot: options.projectRoot,
            specName: options.specName,
            graph,
            sourceIndex
        }),
        development_observation: captureDevelopmentInputObservation({
            projectRoot: options.projectRoot,
            specName: options.specName,
            graph,
            sourceIndex,
            rendererEnvironment: currentRendererEnvironment(),
            entryFilesByNode: options.previous.development_observation?.entry_files_by_node,
            runtimeInertSourcePaths: [
                ...observedRuntimeInertFiles(options.previous.development_observation),
                ...(options.partial.runtimeInertSourcePaths ?? [])
            ]
        }),
        source_stats: sourceIndex.stats(),
        ontology_semantics: options.partial.ontology_semantics
    };
}

interface GenerationGraphInput {
    projectRoot: string;
    specName: string;
    targets: CompetencyTarget[];
    generators: GeneratorModelDescriptor[];
    views: ViewModelDescriptor[];
    rendererEnvironment?: string;
    tuples?: readonly MatchTuple[];
    pairIndex?: CompatibleModulePairIndex;
    sourceIndex?: SourceContentIndex;
    counters?: WorkCounters;
}

interface ManifestSamples {
    snapshot: Pick<DatasetSnapshot, 'rows' | 'imageIdentity'>;
    generatedSplits: SampleSplit[];
    reuseImageIdentityFrom?: DependencyGraphSnapshot;
}

/** Source and match dependencies for planning, independent of stored draws and development baselines. */
export function buildGenerationGraph(options: GenerationGraphInput): DependencyGraphSnapshot {
    return buildGraph(options).dependencyGraph;
}

function buildGraph(options: GenerationGraphInput, samples?: ManifestSamples) {
    const {
        projectRoot,
        specName,
        targets,
        generators,
        views,
        rendererEnvironment = currentRendererEnvironment(),
        tuples: preparedTuples,
        pairIndex: preparedPairIndex,
        sourceIndex = new SourceContentIndex(projectRoot),
        counters
    } = options;
    const pairIndex = preparedPairIndex ?? buildCompatibleModulePairIndex(generators, views);
    const hashes = createCapabilityHashCache(counters);
    const tuples = preparedTuples ?? matchTargets(targets, generators, views, {pairIndex, hashes}).tuples;
    const ontology = datasetOntologyDependency(projectRoot);
    const ontologySemantics = currentOntologySemantics(projectRoot);
    const ontologyIndex = new OntologySemanticIndex(ontologySemantics);
    const modelSourceIndex = new ModelSourceIndex(projectRoot, {excludeTypeOnly: true});
    const nodes = new Map<string, DependencyNode>();
    const rows = samples ? readDatasetRows(samples.snapshot) : [];
    const rowsByPair = new Map<string, DatasetManifestRow[]>();
    for (const row of rows) {
        const key = modulePairKey(row.generator, row.view);
        const group = rowsByPair.get(key);
        if (group) group.push(row);
        else rowsByPair.set(key, [row]);
    }

    const generatorById = new Map(generators.map(entry => [entry.generatorId, entry]));
    const viewById = new Map(views.map(entry => [entry.viewId, entry]));
    const targetsByPair = new Map<string, CompetencyTarget[]>();
    const pairsByTarget = new Map<string, string[]>();
    for (const tuple of tuples) {
        const key = modulePairKey(tuple.generatorId, tuple.viewId);
        const pairTargets = targetsByPair.get(key);
        if (pairTargets) pairTargets.push(tuple.target);
        else targetsByPair.set(key, [tuple.target]);
        const targetPairs = pairsByTarget.get(tuple.target.id);
        if (targetPairs) targetPairs.push(key);
        else pairsByTarget.set(tuple.target.id, [key]);
    }

    const targetNodeByTarget = new Map<string, string>();
    const targetCapabilityNodeByTarget = new Map<string, string>();
    const ontologyNodeByName = new Map<string, string>();
    const ontologyDefinitionNodeByName = new Map<string, string>();
    const ontologyNode = (rawLabel: string): string => {
        const name = ontologyName(rawLabel);
        const existing = ontologyNodeByName.get(name);
        if (existing) return existing;
        const id = nodeId('ontology', name);
        ontologyNodeByName.set(name, id);
        const semantic = ontologySemantics.entities[ontologyIri(rawLabel)];
        addNode(nodes, {
            id,
            kind: 'ontology-entity',
            input_hash: semantic?.identity_hash ?? digestIdentity({ontology, entity: name}),
            dependencies: []
        });
        return id;
    };
    const ontologyDefinitionNode = (rawLabel: string): string => {
        const name = ontologyName(rawLabel);
        const existing = ontologyDefinitionNodeByName.get(name);
        if (existing) return existing;
        const entityId = ontologyNode(rawLabel);
        const id = nodeId('ontology-definition', name);
        ontologyDefinitionNodeByName.set(name, id);
        const semantic = ontologySemantics.entities[ontologyIri(rawLabel)];
        addNode(nodes, {
            id,
            kind: 'ontology-entity',
            input_hash: semantic?.definition_hash ?? digestIdentity({ontology, definition: name}),
            dependencies: [entityId]
        });
        return id;
    };
    const ontologyDependencies = (labels: readonly string[], includeDefinitions = false): string[] => {
        const closure = ontologyIndex.closure(labels);
        const dependencies = closure.entities.map(ontologyNode);
        for (const key of closure.relations) {
            const relation = ontologySemantics.relations[key];
            if (!relation) continue;
            const sourceId = ontologyNode(relation.source);
            const targetId = ontologyNode(relation.target);
            const sourceName = ontologyName(relation.source);
            const targetName = ontologyName(relation.target);
            const id = nodeId('ontology-relation', `${relation.type}:${sourceName}->${targetName}`);
            addNode(nodes, {
                id,
                kind: 'ontology-relation',
                input_hash: relation.input_hash,
                dependencies: [sourceId, targetId]
            });
            dependencies.push(id);
        }
        if (includeDefinitions) dependencies.push(...labels.map(ontologyDefinitionNode));
        return radixSortUtf8([...new Set(dependencies)]);
    };
    for (const target of targets) {
        const capabilityId = targetCapabilityNodeId(specName, target.id);
        const targetId = nodeId('target', `${specName}:${target.id}`);
        targetCapabilityNodeByTarget.set(target.id, capabilityId);
        targetNodeByTarget.set(target.id, targetId);
        addNode(nodes, {
            id: capabilityId,
            kind: 'target-capability',
            input_hash: hashes.target(target),
            dependencies: ontologyDependencies(target.labels)
        });
        addNode(nodes, {
            id: targetId,
            kind: 'competency-target',
            input_hash: digestIdentity({id: target.id, explanation: target.explanation ?? null}),
            dependencies: [capabilityId]
        });
    }

    addNode(nodes, {
        id: matchingPolicyNodeId(),
        kind: 'matching-policy',
        input_hash: matchingPolicyInputHash(),
        dependencies: []
    });

    const validationPolicySources = sourceDependencies(
        nodes,
        sourceIndex,
        validationPolicySourcePaths(projectRoot)
    );
    const validationPolicyHash = validationPolicyInputHash(projectRoot, sourceIndex);
    const validationPolicyId = nodeId('validation-policy', 'vqa');
    addNode(nodes, {
        id: validationPolicyId,
        kind: 'validation-policy',
        input_hash: validationPolicyHash,
        dependencies: validationPolicySources
    });

    const generatorNodeIds = new Map<string, string>();
    const generatorCapabilityNodeIds = new Map<string, string>();
    for (const generator of generators) {
        const matchingSources = sourceDependencies(nodes, sourceIndex, generator.matchingSourcePaths
            ?? modelSourceIndex.dependencies([resolve(generator.module.absolutePath, 'spec.ts')]));
        const sources = sourceDependencies(nodes, sourceIndex, modelSourceIndex.dependencies([
            resolve(generator.module.absolutePath, 'generator.ts'),
            resolve(generator.module.absolutePath, 'spec.ts')
        ]));
        const id = nodeId('generator', generator.generatorId);
        const capabilityId = generatorCapabilityNodeId(generator.generatorId);
        const inferredOutputs = radixSortUtf8([...new Set<string>(
            (generator.spec?.inferredLabels ?? []).flatMap((rule: {produces: readonly string[]}) => rule.produces)
        )]);
        const annotationIdentity = inferredOutputs.length ? {inferred_outputs: inferredOutputs} : {};
        generatorNodeIds.set(generator.generatorId, id);
        generatorCapabilityNodeIds.set(generator.generatorId, capabilityId);
        addNode(nodes, {
            id: capabilityId,
            kind: 'generator-capability',
            input_hash: hashes.generator(generator),
            dependencies: [...matchingSources, ...ontologyDependencies(generatorMatchingOntologyLabels(generator))]
        });
        addNode(nodes, {
            id,
            kind: 'generator-module',
            input_hash: digestIdentity({id: generator.generatorId, ...annotationIdentity}),
            // Inferred outputs describe artifacts and never expand matching capabilities.
            dependencies: [
                capabilityId,
                ...sources,
                ...ontologyDependencies(inferredOutputs)
            ]
        });
    }
    const viewNodeIds = new Map<string, string>();
    const viewCapabilityNodeIds = new Map<string, string>();
    const checklistDependencies = new Map<string, {ids: string[]; paths: string[]}>();
    for (const view of views) {
        const matchingSources = sourceDependencies(nodes, sourceIndex, view.matchingSourcePaths
            ?? modelSourceIndex.dependencies([resolve(view.module.absolutePath, 'spec.ts')]));
        const sources = sourceDependencies(nodes, sourceIndex, modelSourceIndex.dependencies([
            resolve(view.module.absolutePath, 'view.tsx'),
            resolve(view.module.absolutePath, 'spec.ts')
        ]));
        const id = nodeId('view', view.viewId);
        const capabilityId = viewCapabilityNodeId(view.viewId);
        const inferredOutputs = radixSortUtf8([...new Set<string>(
            (view.spec.inferredLabels ?? []).flatMap(rule => rule.produces)
        )]);
        const annotationIdentity = inferredOutputs.length ? {inferred_outputs: inferredOutputs} : {};
        viewNodeIds.set(view.viewId, id);
        viewCapabilityNodeIds.set(view.viewId, capabilityId);
        addNode(nodes, {
            id: capabilityId,
            kind: 'view-capability',
            input_hash: hashes.view(view),
            dependencies: [
                ...matchingSources,
                ...ontologyDependencies(viewMatchingOntologyLabels(view))
            ]
        });
        addNode(nodes, {
            id,
            kind: 'view-module',
            input_hash: digestIdentity({id: view.viewId, ...annotationIdentity}),
            dependencies: [capabilityId, ...sources, ...ontologyDependencies(inferredOutputs)]
        });
        const checklistPaths = [
            resolve(projectRoot, 'src', 'visuals', 'views', 'checklist.md'),
            resolve(view.module.absolutePath, 'checklist.md')
        ];
        checklistDependencies.set(view.viewId, {
            ids: sourceDependencies(
                nodes,
                sourceIndex,
                checklistPaths,
                path => basename(path) === 'checklist.md'
            ),
            paths: checklistPaths
        });
    }

    const modulePairNodeIds = new Map<string, string>();
    for (const pair of pairIndex.orderedPairs) {
        const generatorId = pair.generator.generatorId;
        const viewId = pair.view.viewId;
        const key = modulePairKey(generatorId, viewId);
        const id = modulePairNodeId(generatorId, viewId);
        modulePairNodeIds.set(key, id);
        addNode(nodes, {
            id,
            kind: 'module-pair',
            input_hash: digestIdentity({pair: key}),
            dependencies: [
                matchingPolicyNodeId(),
                generatorCapabilityNodeIds.get(generatorId)!,
                viewCapabilityNodeIds.get(viewId)!
            ]
        });
    }

    const matchNodeByTargetAndPair = new Map<string, string>();
    for (const tuple of tuples) {
        const key = modulePairKey(tuple.generatorId, tuple.viewId);
        const modulePairId = modulePairNodeIds.get(key);
        const targetCapabilityId = targetCapabilityNodeByTarget.get(tuple.target.id);
        if (!modulePairId || !targetCapabilityId) continue;
        const id = matchTupleNodeId(
            specName,
            tuple.target.id,
            tuple.generatorId,
            tuple.viewId
        );
        matchNodeByTargetAndPair.set(`${tuple.target.id}\u0000${key}`, id);
        addNode(nodes, {
            id,
            kind: 'match-tuple',
            input_hash: generationPlanDependencyHash(tuple.plan),
            dependencies: [targetCapabilityId, modulePairId]
        });
    }

    const entries: Record<string, DatasetManifestEntry> = {};
    const executionNodesByPair = new Map<string, Set<string>>();
    const renderNodesByPair = new Map<string, Set<string>>();
    const validationNodesByPair = new Map<string, Set<string>>();
    const imageNodesByTarget = new Map<string, string[]>();
    const vqaContextResolver = createVqaValidationContextResolver(
        counters,
        validationPolicyHash
    );
    const knownLabels = new Set(bundledContext.descriptors().map(descriptor => descriptor.iri));
    for (const key of radixSortUtf8([...targetsByPair.keys()])) {
        const [generatorId, viewId] = key.split('#');
        const generator = generatorById.get(generatorId);
        const view = viewById.get(viewId);
        if (!generator || !view) continue;
        const pairTargets = targetsByPair.get(key)!;
        const identityPolicy = problemIdentityVersion(generator.problemType);
        const pipelineVersion = identityPolicy ? `${GENERATION_PIPELINE_VERSION}:${identityPolicy}` : GENERATION_PIPELINE_VERSION;
        const pairNodeId = nodeId('pair', key);
        const pairMatchNodeIds = radixSortUtf8(pairTargets
            .map(target => matchNodeByTargetAndPair.get(`${target.id}\u0000${key}`))
            .filter((id): id is string => Boolean(id)));
        addNode(nodes, {
            id: pairNodeId,
            kind: 'generation-pair',
            input_hash: digestIdentity({
                pipeline: pipelineVersion,
                renderer: rendererEnvironment,
                pair: key
            }),
            dependencies: [
                generatorNodeIds.get(generatorId)!,
                viewNodeIds.get(viewId)!,
                ...pairMatchNodeIds
            ]
        });
        if (!samples) continue;
        const executionNodes = new Set([pairNodeId]);
        executionNodesByPair.set(key, executionNodes);
        renderNodesByPair.set(key, new Set([pairNodeId]));
        validationNodesByPair.set(key, new Set());
        const pairRows = rowsByPair.get(key) ?? [];
        const sampleCounts: Record<SampleSplit, number> = {train: 0, val: 0};
        for (const row of pairRows) sampleCounts[row._split]++;
        const pairSplits = radixSortUtf8([...new Set(pairRows.map(row => row._split))]) as SampleSplit[];
        entries[key] = {
            generator: generatorId,
            view: viewId,
            renderer_environment: rendererEnvironment,
            sample_counts: sampleCounts,
            generated_splits: pairSplits.length > 0 ? pairSplits : [...samples.generatedSplits],
            execution_nodes: [],
            render_nodes: [],
            validation_nodes: []
        };
    }

    const rowsByShard = new Map<string, DatasetManifestRow[]>();
    if (samples) for (const row of rows) {
        const key = modulePairKey(row.generator, row.view);
        const pairNodeId = nodeId('pair', key);
        const executionNodes = executionNodesByPair.get(key);
        if (!nodes.has(pairNodeId) || !executionNodes) continue;
        const imageId = nodeId('image', row.sample_key);
        const reusableImage = samples.reuseImageIdentityFrom?.nodes[imageId];
        const imageDigest = reusableImage?.output
            ? {
                sha256: reusableImage.output.content_hash,
                bytes: reusableImage.output.bytes ?? 0
            }
            : samples.snapshot.imageIdentity(row._split, row.sample_key);
        const rowMatchNodes = targetIdsOf(row)
            .map(targetId => matchNodeByTargetAndPair.get(`${targetId}\u0000${key}`))
            .filter((id): id is string => Boolean(id));
        const missingLabels = (row.labels ?? []).filter(label => !knownLabels.has(ontologyIri(label)));
        addNode(nodes, {
            id: imageId,
            kind: 'image',
            input_hash: reusableImage?.input_hash ?? digestIdentity({
                sample_key: row.sample_key,
                content_fingerprint: row.content_fingerprint,
                task_fingerprint: row.task_fingerprint,
                generation_plan_hash: row.generation_plan_hash,
                generation_replay: row.generation_replay,
                prepared_view: row.prepared_view,
                image_sha256: imageDigest.sha256
            }),
            // Retired labels cannot receive a current VQA key. Their explicit
            // dependencies invalidate the image even when its bytes are reused,
            // so the owning pair is regenerated before publishing a fresh graph.
            dependencies: [pairNodeId, ...rowMatchNodes, ...missingLabels.map(ontologyNode)],
            output: {content_hash: imageDigest.sha256, bytes: imageDigest.bytes}
        });
        executionNodes.add(imageId);
        renderNodesByPair.get(key)?.add(imageId);
        if (missingLabels.length === 0) {
            const labelDependencies = ontologyDependencies(row.labels ?? [], true);
            const checklist = checklistDependencies.get(row.view);
            if (!checklist) throw new Error(`VQA checklist dependencies are missing for view ${row.view}.`);
            const vqaId = nodeId('vqa', row.sample_key);
            const vqaDependencies = radixSortUtf8([
                imageId,
                validationPolicyId,
                ...checklist.ids,
                ...labelDependencies
            ]);
            const validationCacheKey = vqaContextResolver.resolve(
                imageDigest.sha256,
                checklist.paths,
                row.labels ?? []
            ).validationCacheKey;
            counters?.add('vqa.graph_key_recomputes');
            addNode(nodes, {
                id: vqaId,
                kind: 'vqa-record',
                input_hash: validationCacheKey,
                dependencies: vqaDependencies
            });
            executionNodes.add(vqaId);
            validationNodesByPair.get(key)?.add(vqaId);
        }
        for (const targetId of targetIdsOf(row)) {
            const targetImages = imageNodesByTarget.get(targetId);
            if (targetImages) targetImages.push(imageId);
            else imageNodesByTarget.set(targetId, [imageId]);
        }
        const shardKey = `${key}#${row._split}`;
        const shardRows = rowsByShard.get(shardKey);
        if (shardRows) shardRows.push(row);
        else rowsByShard.set(shardKey, [row]);
    }

    for (const shardKey of radixSortUtf8([...rowsByShard.keys()])) {
        const rowsInShard = rowsByShard.get(shardKey)!;
        const first = rowsInShard[0];
        const key = modulePairKey(first.generator, first.view);
        const shardId = nodeId('shard', shardKey);
        const imageIds = radixSortUtf8(rowsInShard.map(row => nodeId('image', row.sample_key)));
        const shardHash = digestIdentity(rowsInShard.map(row => ({
            sample_key: row.sample_key,
            image: nodes.get(nodeId('image', row.sample_key))?.output?.content_hash
        })));
        addNode(nodes, {
            id: shardId,
            kind: 'dataset-shard',
            input_hash: shardHash,
            dependencies: [nodeId('pair', key), ...imageIds],
            output: {content_hash: shardHash}
        });
        executionNodesByPair.get(key)?.add(shardId);
        renderNodesByPair.get(key)?.add(shardId);
    }

    for (const target of targets) {
        const assetId = nodeId('asset-index', `${specName}:${target.id}`);
        const coverageId = nodeId('coverage', `${specName}:${target.id}`);
        const targetId = targetNodeByTarget.get(target.id)!;
        const matchIds = radixSortUtf8([...(pairsByTarget.get(target.id) ?? [])]
            .map(key => matchNodeByTargetAndPair.get(`${target.id}\u0000${key}`))
            .filter((id): id is string => id !== undefined && nodes.has(id)));
        const imageIds = radixSortUtf8([...new Set(imageNodesByTarget.get(target.id) ?? [])]);
        addNode(nodes, {
            id: assetId,
            kind: 'asset-index-record',
            input_hash: digestIdentity({producer: 'asset-index-v1', target: target.id}),
            dependencies: [targetId, ...imageIds]
        });
        addNode(nodes, {
            id: coverageId,
            kind: 'coverage-record',
            input_hash: digestIdentity({producer: 'coverage-v1', target: target.id}),
            dependencies: [targetId, assetId, ...matchIds]
        });
    }

    for (const [key, entry] of Object.entries(entries)) {
        entry.execution_nodes = radixSortUtf8([...(executionNodesByPair.get(key) ?? [])]);
        entry.render_nodes = radixSortUtf8([...(renderNodesByPair.get(key) ?? [])]);
        entry.validation_nodes = radixSortUtf8([...(validationNodesByPair.get(key) ?? [])]);
    }
    const dependencyGraph = createDependencyGraphSnapshot(
        [...nodes.values()],
        DEPENDENCY_PLANNER_EPOCH,
        buildDependencyMatchingIndex(targets, tuples)
    );
    return {
        dependencyGraph, entries, rowPairKeys: radixSortUtf8([...rowsByPair.keys()]),
        sourceIndex, rendererEnvironment, ontologySemantics, excludedTypeSourcePaths: modelSourceIndex.excludedTypeSourcePaths
    };
}

export function buildDatasetManifest(options: GenerationGraphInput & {
    datasetDir: string;
    generatedSplits: SampleSplit[];
    reuseImageIdentityFrom?: DependencyGraphSnapshot;
    previousObservation?: DevelopmentInputObservation;
    datasetSnapshot?: DatasetSnapshot;
}): DatasetManifestBuild {
    const {projectRoot, specName, generators, views, generatedSplits, reuseImageIdentityFrom} = options;
    const {
        dependencyGraph, entries, rowPairKeys, sourceIndex, rendererEnvironment, ontologySemantics, excludedTypeSourcePaths
    } = buildGraph(options, {
        snapshot: options.datasetSnapshot ?? readDatasetSnapshot(options.datasetDir),
        generatedSplits,
        reuseImageIdentityFrom
    });
    // Missing files drop out of discovery. Keep watching previously excluded
    // paths so their reappearance can invalidate the next observation.
    const runtimeInertSourcePaths = [
        ...excludedTypeSourcePaths,
        ...observedRuntimeInertFiles(options.previousObservation).filter(path => !existsSync(resolve(projectRoot, path)))
    ];
    return {
        entries,
        dependency_graph: dependencyGraph,
        row_pair_keys: rowPairKeys,
        runtimeInertSourcePaths,
        pipeline_machinery: capturePipelineMachinery({
            projectRoot,
            specName,
            graph: dependencyGraph,
            sourceIndex
        }),
        development_observation: captureDevelopmentInputObservation({
            projectRoot,
            specName,
            graph: dependencyGraph,
            sourceIndex,
            rendererEnvironment,
            runtimeInertSourcePaths,
            entryFilesByNode: Object.fromEntries([
                ...generators.map(generator => [
                    nodeId('generator', generator.generatorId),
                    relative(projectRoot, resolve(generator.module.absolutePath, 'generator.ts'))
                        .replaceAll('\\', '/')
                ]),
                ...views.map(view => [
                    nodeId('view', view.viewId),
                    relative(projectRoot, resolve(view.module.absolutePath, 'view.tsx'))
                        .replaceAll('\\', '/')
                ])
            ])
        }),
        source_stats: sourceIndex.stats(),
        ontology_semantics: {
            ontology_entities: Object.keys(ontologySemantics.entities).length,
            ontology_relations: Object.keys(ontologySemantics.relations).length,
            dependency: datasetOntologyDependency(projectRoot),
            provenance_hash: datasetOntologyProvenanceHash(projectRoot)
        }
    };
}

export function readDatasetManifest(datasetDir: string, options?: DatasetSnapshotReadOptions): DatasetManifest | null {
    return (readDatasetSnapshot(datasetDir, options).buildManifest as DatasetManifest | null) ?? null;
}

/** A manifest upgrade establishes a fresh baseline for both splits and every pair. */
export function assertDatasetManifestUpgradeScope(
    manifest: Pick<DatasetManifest, 'schema_version'> | null,
    fullDataset: boolean
): void {
    if (manifest && manifest.schema_version !== DATASET_MANIFEST_SCHEMA_VERSION && !fullDataset) {
        throw new Error(`Dataset manifest schema ${manifest.schema_version} requires a new baseline; ${REBUILD_HINT}.`);
    }
}

/**
 * Resolves the persisted inputs consumed by a generation run.
 * A complete replacement deliberately ignores an obsolete pointerless layout;
 * incremental and scoped runs must still reject that layout as an unsafe baseline.
 */
export function resolveDatasetGenerationBaseline(
    datasetDir: string,
    replacesCompleteDataset: boolean
): {
    previousManifest: DatasetManifest | null;
    datasetSnapshot: DatasetSnapshot | undefined;
} {
    const replacesPointerlessDataset = replacesCompleteDataset
        && !existsSync(resolve(datasetDir, 'current.json'));
    if (replacesPointerlessDataset) {
        return {previousManifest: null, datasetSnapshot: emptyDatasetSnapshot(datasetDir)};
    }
    // Generation republishes the execution log, so a damaged previous log must not block it.
    const datasetSnapshot = readDatasetSnapshot(datasetDir, {requireExecutionLog: false});
    return {
        previousManifest: (datasetSnapshot.buildManifest as DatasetManifest | null) ?? null,
        datasetSnapshot
    };
}

function selectedPair(
    key: string,
    entry: DatasetManifestEntry,
    scope: ManifestUpdateScope,
    generators: ReadonlySet<string>,
    views: ReadonlySet<string> | null,
    pairs: ReadonlySet<string> | null
): boolean {
    if (scope.fullDataset) return true;
    if (pairs) return pairs.has(key);
    return generators.has(entry.generator) && (!views || views.has(entry.view));
}

export function createDatasetManifest(options: {
    projectRoot: string;
    specName: string;
    build: DatasetManifestBuild;
    scope: ManifestUpdateScope;
    previous: DatasetManifest | null;
}) {
    const {projectRoot, specName, build, scope, previous} = options;
    const plan = assertDatasetGenerationScope(previous, build, scope);
    const manifest: DatasetManifest = {
        schema_version: DATASET_MANIFEST_SCHEMA_VERSION,
        planner_epoch: DEPENDENCY_PLANNER_EPOCH,
        complete: true,
        spec: specName,
        ontology_dependency: datasetOntologyDependency(projectRoot),
        ontology_provenance_hash: datasetOntologyProvenanceHash(projectRoot),
        generated_at: new Date().toISOString(),
        ...(build.development_observation
            ? {development_observation: build.development_observation}
            : {}),
        ...(build.pipeline_machinery ? {pipeline_machinery: build.pipeline_machinery} : {}),
        dependency_graph: build.dependency_graph,
        entries: Object.fromEntries(radixSortUtf8(Object.keys(build.entries))
            .map(key => [key, build.entries[key]]))
    };
    const {reusable_outputs: _outputs, ...executionPlan} = plan;
    return {manifest, executionPlan};
}

/** Resolves exact current and removed pair units reached by a dependency delta. */
export function affectedDatasetPairKeys(
    plan: DependencyDeltaPlan,
    build: DatasetManifestBuild,
    previous: DatasetManifest | null
): string[] {
    const affected = new Set(plan.affected_nodes);
    const keys = new Set<string>();
    for (const [key, entry] of new Map([
        ...Object.entries(previous?.entries ?? {}),
        ...Object.entries(build.entries)
    ])) {
        if (entry.render_nodes.some(node => affected.has(node))) keys.add(key);
    }
    for (const node of plan.removed_nodes) {
        if (node.startsWith('pair:')) keys.add(node.slice('pair:'.length));
    }
    return radixSortUtf8([...keys]);
}

/** Resolves pairs whose persisted execution subgraphs must be rebuilt, even without new pixels. */
export function affectedDatasetExecutionPairKeys(
    plan: DependencyDeltaPlan,
    previous: DatasetManifest
): string[] {
    const affected = new Set(plan.affected_nodes);
    const keys = new Set(Object.entries(previous.entries)
        .filter(([, entry]) => entry.execution_nodes.some(node => affected.has(node)))
        .map(([key]) => key));
    for (const node of plan.removed_nodes) {
        if (node.startsWith('pair:')) keys.add(node.slice('pair:'.length));
    }
    return radixSortUtf8([...keys]);
}

/** Fails before rendering when an explicit scope omits part of the affected closure. */
export function assertDatasetGenerationScope(
    previous: DatasetManifest | null,
    build: DatasetManifestBuild,
    scope: ManifestUpdateScope
): DependencyDeltaPlan {
    const plan = planDependencyDelta(previous?.dependency_graph ?? null, build.dependency_graph);
    if (scope.fullDataset || plan.clean) return plan;
    const affected = new Set(plan.affected_nodes);
    // A removed pair is never affected, yet its stored rows survive an unselected scope.
    const removed = new Set(plan.removed_nodes);
    const changed = (id: string) => affected.has(id) || removed.has(id);
    const generators = new Set(scope.generatorIds);
    const views = scope.viewIds ? new Set(scope.viewIds) : null;
    const pairs = scope.pairKeys ? new Set(scope.pairKeys) : null;
    const entries = new Map([
        ...Object.entries(previous?.entries ?? {}),
        ...Object.entries(build.entries)
    ]);
    const outsideScope = [...entries].filter(([key, entry]) =>
        !selectedPair(key, entry, scope, generators, views, pairs)
        && entry.render_nodes.some(changed)
    );
    if (outsideScope.length > 0) {
        const first = outsideScope[0];
        const causeNode = first[1].render_nodes.find(changed)!;
        const cause = removed.has(causeNode)
            ? `${causeNode} (removed)` : explainAffectedNode(plan, causeNode) ?? causeNode;
        throw new Error(
            `Scoped generation affects ${outsideScope.length} generator/view pair(s) outside its selection; `
            + `first is ${first[0]} via ${cause}. Run the broader affected scope or a full generation.`
        );
    }
    return plan;
}

/** Reuses a persisted manifest for freshness, counting rows from the current snapshot instead of trusting its counts. */
export function persistedManifestBuild(
    manifest: DatasetManifest,
    rowsBySplit: Iterable<readonly [SampleSplit, Iterable<{generator: string; view: string}>]>
): DatasetManifestBuild {
    const countsByPair = new Map<string, Record<SampleSplit, number>>();
    for (const [split, rows] of rowsBySplit) {
        for (const row of rows) {
            const key = modulePairKey(row.generator, row.view);
            const counts = countsByPair.get(key) ?? {train: 0, val: 0};
            counts[split]++;
            countsByPair.set(key, counts);
        }
    }
    return {
        entries: Object.fromEntries(Object.entries(manifest.entries).map(([key, entry]) => [
            key, {...entry, sample_counts: countsByPair.get(key) ?? {train: 0, val: 0}}
        ])),
        dependency_graph: manifest.dependency_graph,
        development_observation: manifest.development_observation,
        pipeline_machinery: manifest.pipeline_machinery,
        row_pair_keys: radixSortUtf8([...countsByPair.keys()]),
        source_stats: {directories_read: 0, files_read: 0, bytes_read: 0},
        ontology_semantics: {
            ontology_entities: 0,
            ontology_relations: 0,
            dependency: manifest.ontology_dependency,
            provenance_hash: manifest.ontology_provenance_hash
        }
    };
}

const MODULE_SOURCE_ROOTS = {generator: 'src/generators/', view: 'src/visuals/views/'} as const;

/**
 * Module paths recorded by each module node's own `spec.ts` edge, so a deleted module keeps its category.
 * A module's closure can include a sibling's base spec, so only the edge ending in `/<id>/spec.ts` counts.
 */
export function recordedModulePaths(
    graph: DependencyGraphSnapshot | undefined,
    role: 'generator' | 'view'
): Map<string, string> {
    const prefix = `source:${MODULE_SOURCE_ROOTS[role]}`;
    const paths = new Map<string, string>();
    for (const [id, node] of Object.entries(graph?.nodes ?? {})) {
        if (!id.startsWith(`${role}:`)) continue;
        const moduleId = id.slice(role.length + 1);
        const own = `/${moduleId}/spec.ts`;
        const spec = node.dependencies.find(dependency => dependency.startsWith(prefix)
            && (dependency.endsWith(own) || dependency === `${prefix}${moduleId}/spec.ts`));
        if (spec) paths.set(moduleId, spec.slice(prefix.length, -'/spec.ts'.length));
    }
    return paths;
}

/** Matches a CLI module filter as discovery does; a module without a known path matches conservatively. */
export function moduleFilterMatches(filter: string, id: string, relativePath: string | undefined): boolean {
    if (relativePath === undefined) return true;
    const segments = relativePath.split('/');
    return id === filter || relativePath === filter || (segments.length > 1 && segments[0] === filter);
}

export function datasetFreshnessIssues(
    manifest: DatasetManifest | null,
    specName: string,
    currentBuild: DatasetManifestBuild,
    isPairSelected: (generator: string, view: string) => boolean = () => true
): string[] {
    if (!manifest) return ['manifest.json is missing; regenerate this dataset.'];
    const issues: string[] = [];
    if (manifest.schema_version !== DATASET_MANIFEST_SCHEMA_VERSION) {
        issues.push(`manifest schema ${manifest.schema_version} is not supported (expected ${DATASET_MANIFEST_SCHEMA_VERSION}).`);
    }
    if (manifest.planner_epoch !== DEPENDENCY_PLANNER_EPOCH || manifest.complete !== true) {
        issues.push('manifest dependency plan is incomplete or uses an unsupported planner epoch.');
    }
    if (manifest.dependency_graph?.schema_version !== DEPENDENCY_GRAPH_SCHEMA_VERSION
        || manifest.dependency_graph?.planner_epoch !== DEPENDENCY_PLANNER_EPOCH
        || manifest.dependency_graph?.complete !== true) {
        issues.push('manifest dependency graph format is unsupported; rebuild generation plans.');
    }
    if (currentBuild.dependency_graph.matching_index
        && !manifest.dependency_graph?.matching_index?.generation_plans_by_target) {
        issues.push('manifest matching index lacks generation plans; rebuild the dependency graph.');
    }
    if (manifest.spec !== specName) issues.push(`manifest belongs to spec "${manifest.spec}", not "${specName}".`);
    if ((currentBuild.ontology_semantics.dependency
            && manifest.ontology_dependency !== currentBuild.ontology_semantics.dependency)
        || (currentBuild.ontology_semantics.provenance_hash
            && manifest.ontology_provenance_hash !== currentBuild.ontology_semantics.provenance_hash)) {
        issues.push('manifest ontology provenance differs from the exact installed ontology.');
    }
    if (issues.length > 0) return issues;

    const currentEntries = Object.entries(currentBuild.entries)
        .filter(([, entry]) => isPairSelected(entry.generator, entry.view));
    const recordedEntries = Object.entries(manifest.entries)
        .filter(([, entry]) => isPairSelected(entry.generator, entry.view));
    for (const [key, current] of currentEntries) {
        if (current.sample_counts.train === 0 && current.sample_counts.val === 0) {
            issues.push(`${key} matches the current spec but has no dataset rows.`);
        }
        const recorded = manifest.entries[key];
        if (!recorded) {
            issues.push(`${key} is missing from the manifest.`);
        } else if (recorded.sample_counts.train !== current.sample_counts.train
            || recorded.sample_counts.val !== current.sample_counts.val) {
            issues.push(`${key} metadata counts changed since generation.`);
        }
    }
    const obsoletePairs = new Set(recordedEntries.map(([key]) => key).filter(key => !currentBuild.entries[key]));

    if (manifest.dependency_graph !== currentBuild.dependency_graph) {
        const plan = planDependencyDelta(manifest.dependency_graph, currentBuild.dependency_graph);
        const selectedNodes = new Set(currentEntries.flatMap(([, entry]) => entry.render_nodes));
        const affected = plan.affected_nodes.filter(id => selectedNodes.has(id));
        if (affected.length > 0) {
            const first = affected[0];
            issues.push(
                `${affected.length} selected dependency node(s) are stale; first affected path: `
                + `${explainAffectedNode(plan, first) ?? first}.`
            );
        }
        const recordedRenderNodes = new Set(recordedEntries.flatMap(([, entry]) => entry.render_nodes));
        const removedRenderNodes: string[] = [];
        for (const id of plan.removed_nodes) {
            if (id.startsWith('pair:')) {
                const key = id.slice('pair:'.length);
                const [generator, view] = key.split('#');
                if (isPairSelected(generator, view)) obsoletePairs.add(key);
            } else if (recordedRenderNodes.has(id)) {
                removedRenderNodes.push(id);
            }
        }
        if (removedRenderNodes.length > 0) {
            issues.push(`${removedRenderNodes.length} selected render dependency node(s) were removed; `
                + `first was ${removedRenderNodes[0]}.`);
        }
    }
    for (const key of radixSortUtf8([...obsoletePairs])) {
        issues.push(`${key} remains in the manifest but no longer matches the current spec.`);
    }
    const orphanRowPairs = (currentBuild.row_pair_keys ?? []).filter(key => {
        if (currentBuild.entries[key] || obsoletePairs.has(key)) return false;
        const [generator, view] = key.split('#');
        return isPairSelected(generator, view);
    });
    for (const key of radixSortUtf8(orphanRowPairs)) {
        issues.push(`${key} has dataset rows but no longer matches the current spec; `
            + 'only an unfiltered generate:dataset removes them.');
    }
    return issues;
}

export function datasetRendererIssues(
    manifest: DatasetManifest | null,
    expectedRendererEnvironment: string
): string[] {
    if (!manifest) return ['manifest.json is missing; renderer environment cannot be verified.'];
    return Object.entries(manifest.entries)
        .filter(([, entry]) => entry.renderer_environment !== expectedRendererEnvironment)
        .map(([key, entry]) =>
            `${key} was rendered by "${entry.renderer_environment || 'unknown'}" instead of "${expectedRendererEnvironment}".`
        );
}
