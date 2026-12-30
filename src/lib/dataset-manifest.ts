import {readFileSync} from 'node:fs';
import {basename, resolve} from 'node:path';
import type {CompetencyTarget} from '../types/ml-engine.ts';
import {problemIdentityVersion} from '../types/problem-identity.ts';
import {SourceContentIndex, digestIdentity, radixSortUtf8} from './content-identity.ts';
import {resolveOntologyProvenance} from './coverage-identity.ts';
import {
    DEPENDENCY_PLANNER_EPOCH, createDependencyGraphSnapshot, generationPlanDependencyHash,
    type DependencyGraphSnapshot, type DependencyNode
} from './dependency-planner.ts';
import {OntologySemanticIndex, buildOntologySemanticSnapshot, type OntologySemanticSnapshot} from './external-semantics.ts';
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
    type CompatibleModulePairIndex,
    type MatchTuple
} from './matching.ts';
import type {GeneratorModelDescriptor, ViewModelDescriptor} from './model-catalog.ts';
import {ModelSourceIndex} from './model-source-index.ts';
import {currentRendererEnvironment} from './render-environment.ts';
import type {WorkCounters} from './work-counters.ts';

const GENERATION_PIPELINE_VERSION = 'canonical-final-annotations-v1';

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

function datasetOntologyDependency(projectRoot: string): string {
    const packageJson = JSON.parse(readFileSync(resolve(projectRoot, 'package.json'), 'utf-8'));
    return packageJson.dependencies?.['edugraph-ts'] ?? 'unknown';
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
    paths: readonly string[]
): string[] {
    const identities = sourceIndex.identities(paths, {include: includeRenderSource});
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

/** Source and match dependencies for planning, independent of stored draws and development baselines. */
export function buildGenerationGraph(options: GenerationGraphInput): DependencyGraphSnapshot {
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

    const generatorById = new Map(generators.map(entry => [entry.generatorId, entry]));
    const viewById = new Map(views.map(entry => [entry.viewId, entry]));
    const targetsByPair = new Map<string, CompetencyTarget[]>();
    for (const tuple of tuples) {
        const key = modulePairKey(tuple.generatorId, tuple.viewId);
        const pairTargets = targetsByPair.get(key);
        if (pairTargets) pairTargets.push(tuple.target);
        else targetsByPair.set(key, [tuple.target]);
    }

    const targetCapabilityNodeByTarget = new Map<string, string>();
    const ontologyNodeByName = new Map<string, string>();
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
    const ontologyDependencies = (labels: readonly string[]): string[] => {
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
        return radixSortUtf8([...new Set(dependencies)]);
    };
    for (const target of targets) {
        const capabilityId = targetCapabilityNodeId(specName, target.id);
        const targetId = nodeId('target', `${specName}:${target.id}`);
        targetCapabilityNodeByTarget.set(target.id, capabilityId);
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
    }
    return createDependencyGraphSnapshot(
        [...nodes.values()],
        DEPENDENCY_PLANNER_EPOCH,
        buildDependencyMatchingIndex(targets, tuples)
    );
}

/** Matches a CLI module filter as discovery does; a module without a known path matches conservatively. */
export function moduleFilterMatches(filter: string, id: string, relativePath: string | undefined): boolean {
    if (relativePath === undefined) return true;
    const segments = relativePath.split('/');
    return id === filter || relativePath === filter || (segments.length > 1 && segments[0] === filter);
}
