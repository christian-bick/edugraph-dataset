import {digestIdentity, radixSortUtf8} from './content-identity.ts';
import {validateGenerationPlan} from './compatibility.ts';
import type {GenerationPlan} from '../types/compatibility.ts';

export const DEPENDENCY_GRAPH_SCHEMA_VERSION = 5;
export const DEPENDENCY_PLANNER_EPOCH = 6;

export const DEPENDENCY_NODE_KINDS = [
    'source-file',
    'matching-policy',
    'validation-policy',
    'target-capability',
    'generator-capability',
    'view-capability',
    'generator-module',
    'view-module',
    'module-pair',
    'match-tuple',
    'generation-pair',
    'competency-target',
    'ontology-entity',
    'ontology-relation',
    'dataset-shard',
    'image',
    'vqa-record',
    'asset-index-record',
    'coverage-record'
] as const;

export type DependencyNodeKind = typeof DEPENDENCY_NODE_KINDS[number];

export interface ContentAddressedOutput {
    content_hash: string;
    bytes?: number;
}

export interface DependencyNode {
    id: string;
    kind: DependencyNodeKind;
    input_hash: string;
    dependencies: string[];
    output?: ContentAddressedOutput;
}

export interface DependencyGraphSnapshot {
    schema_version: number;
    planner_epoch: number;
    complete: true;
    nodes: Record<string, DependencyNode>;
    matching_index?: DependencyMatchingIndex;
}

export interface DependencyMatchingIndex {
    target_ids_by_label: Record<string, string[]>;
    targets_without_ontology_labels: string[];
    matched_pair_keys_by_target: Record<string, string[]>;
    generation_plans_by_target: Record<string, Record<string, GenerationPlan>>;
}

/** Match nodes identify both the admitted space and the exact metadata used to derive it. */
export function generationPlanDependencyHash(plan: GenerationPlan): string {
    return digestIdentity({generation_plan_hash: plan.hash, generation_plan_input_hash: plan.inputHash});
}

export interface DependencyCause {
    root: string;
    /** Previous node on the causal path; omitted on the changed root. */
    via?: string;
}

export interface DependencyDeltaPlan {
    clean: boolean;
    changed_roots: string[];
    removed_nodes: string[];
    affected_nodes: string[];
    rebuild_nodes: string[];
    reuse_nodes: string[];
    reusable_outputs: Record<string, ContentAddressedOutput>;
    schedule: string[];
    causes: Record<string, DependencyCause>;
    work: {
        current_nodes: number;
        previous_nodes: number;
        indexed_edges: number;
        closure_edge_visits: number;
        schedule_edge_visits: number;
    };
}

const kindSet = new Set<string>(DEPENDENCY_NODE_KINDS);

function sameStrings(left: readonly string[], right: readonly string[]): boolean {
    if (left.length !== right.length) return false;
    for (let index = 0; index < left.length; index++) {
        if (left[index] !== right[index]) return false;
    }
    return true;
}

function normalizedNode(node: DependencyNode): DependencyNode {
    if (!node.id) throw new Error('Dependency node ids must be non-empty.');
    if (!kindSet.has(node.kind)) throw new Error(`Unsupported dependency node kind: ${node.kind}.`);
    if (!node.input_hash) throw new Error(`Dependency node ${node.id} has no input hash.`);
    const dependencies = radixSortUtf8([...new Set(node.dependencies)]);
    if (dependencies.includes(node.id)) throw new Error(`Dependency node ${node.id} depends on itself.`);
    if (node.output && !node.output.content_hash) {
        throw new Error(`Dependency node ${node.id} has an output without a content hash.`);
    }
    return {...node, dependencies};
}

function normalizedGenerationPlans(index: DependencyMatchingIndex): DependencyMatchingIndex['generation_plans_by_target'] {
    if (!index.generation_plans_by_target || typeof index.generation_plans_by_target !== 'object') {
        throw new Error('Matching index lacks generation plans; rebuild the dependency graph.');
    }
    const plans: DependencyMatchingIndex['generation_plans_by_target'] = {};
    for (const targetId of radixSortUtf8(Object.keys(index.matched_pair_keys_by_target))) {
        const recorded = index.generation_plans_by_target[targetId];
        const pairs = radixSortUtf8([...new Set(index.matched_pair_keys_by_target[targetId])]);
        if (!recorded || !sameStrings(radixSortUtf8(Object.keys(recorded)), pairs)) {
            throw new Error(`Matching plans differ from recorded pairs for ${targetId}; rebuild the dependency graph.`);
        }
        plans[targetId] = Object.fromEntries(pairs.map(pairKey => {
            const plan = validateGenerationPlan(recorded[pairKey]);
            if (plan.identity.targetId !== targetId
                || `${plan.identity.generatorId}#${plan.identity.viewId}` !== pairKey
                || !plan.inputHash) {
                throw new Error(`Matching plan identity is invalid for ${targetId}#${pairKey}; rebuild the dependency graph.`);
            }
            return [pairKey, plan];
        }));
    }
    if (!sameStrings(radixSortUtf8(Object.keys(index.generation_plans_by_target)), Object.keys(plans))) {
        throw new Error('Matching index has unreferenced generation plans; rebuild the dependency graph.');
    }
    return plans;
}

/** Creates a canonical, complete graph after validating every direct edge. */
export function createDependencyGraphSnapshot(
    nodes: readonly DependencyNode[],
    plannerEpoch = DEPENDENCY_PLANNER_EPOCH,
    matchingIndex?: DependencyMatchingIndex
): DependencyGraphSnapshot {
    const byId = new Map<string, DependencyNode>();
    for (const rawNode of nodes) {
        const node = normalizedNode(rawNode);
        if (byId.has(node.id)) throw new Error(`Duplicate dependency node id: ${node.id}.`);
        byId.set(node.id, node);
    }
    for (const node of byId.values()) {
        for (const dependency of node.dependencies) {
            if (!byId.has(dependency)) {
                throw new Error(`Dependency node ${node.id} references missing node ${dependency}.`);
            }
        }
    }
    const ids = radixSortUtf8([...byId.keys()]);
    const normalizedMatchingIndex = matchingIndex ? {
        target_ids_by_label: Object.fromEntries(radixSortUtf8(
            Object.keys(matchingIndex.target_ids_by_label)
        ).map(label => [
            label,
            radixSortUtf8([...new Set(matchingIndex.target_ids_by_label[label])])
        ])),
        targets_without_ontology_labels: radixSortUtf8([
            ...new Set(matchingIndex.targets_without_ontology_labels)
        ]),
        matched_pair_keys_by_target: Object.fromEntries(radixSortUtf8(
            Object.keys(matchingIndex.matched_pair_keys_by_target)
        ).map(targetId => [
            targetId,
            radixSortUtf8([...new Set(matchingIndex.matched_pair_keys_by_target[targetId])])
        ])),
        generation_plans_by_target: normalizedGenerationPlans(matchingIndex)
    } : undefined;
    return {
        schema_version: DEPENDENCY_GRAPH_SCHEMA_VERSION,
        planner_epoch: plannerEpoch,
        complete: true,
        nodes: Object.fromEntries(ids.map(id => [id, byId.get(id)!])),
        ...(normalizedMatchingIndex ? {matching_index: normalizedMatchingIndex} : {})
    };
}

function snapshotIsSupported(snapshot: DependencyGraphSnapshot): boolean {
    return snapshot.schema_version === DEPENDENCY_GRAPH_SCHEMA_VERSION
        && snapshot.planner_epoch === DEPENDENCY_PLANNER_EPOCH
        && snapshot.complete === true;
}

function nodeChanged(previous: DependencyNode, current: DependencyNode): boolean {
    return previous.kind !== current.kind
        || previous.input_hash !== current.input_hash
        || !sameStrings(previous.dependencies, current.dependencies);
}

function addReverseEdges(
    snapshot: DependencyGraphSnapshot,
    reverse: Map<string, string[]>
): number {
    let edges = 0;
    for (const node of Object.values(snapshot.nodes)) {
        for (const dependency of node.dependencies) {
            edges++;
            const dependents = reverse.get(dependency);
            if (dependents) dependents.push(node.id);
            else reverse.set(dependency, [node.id]);
        }
    }
    return edges;
}

export const TYPE_FILE_IMAGE_COUNTER = 'dataset.images_affected_only_by_type_files';

// Keep the measurement comparable with D1's stored-plan replay. In particular,
// problems.ts also supplies matching data, so attribution does not imply safe reuse.
const measuredTypeSources = new Set([
    'compatibility', 'module-spec', 'view-spec', 'problems', 'generation-plan', 'ml-engine', 'generator-spec',
].map(name => `source:src/types/${name}.ts`));

function reachableDependents(roots: readonly string[], reverse: ReadonlyMap<string, readonly string[]>): Set<string> {
    const reached = new Set(roots);
    const queue = [...reached];
    for (let cursor = 0; cursor < queue.length; cursor++) {
        for (const dependent of reverse.get(queue[cursor]) ?? []) {
            if (reached.has(dependent)) continue;
            reached.add(dependent);
            queue.push(dependent);
        }
    }
    return reached;
}

function matchContentHashes(graph: DependencyGraphSnapshot): Map<string, string> {
    const hashes = new Map<string, string>();
    for (const byPair of Object.values(graph.matching_index?.generation_plans_by_target ?? {})) {
        for (const plan of Object.values(byPair)) hashes.set(generationPlanDependencyHash(plan), plan.hash);
    }
    return hashes;
}

/** Count existing images attributed exclusively to the measured type source paths. */
export function countImagesAffectedOnlyByTypeFiles(
    previous: DependencyGraphSnapshot | null,
    current: DependencyGraphSnapshot,
    plan: Pick<DependencyDeltaPlan, 'clean' | 'changed_roots' | 'affected_nodes'>,
): number {
    if (!previous || plan.clean) return 0;
    const typeRoots = new Set(plan.changed_roots.filter(id => measuredTypeSources.has(id)
        && (current.nodes[id] ?? previous.nodes[id])?.kind === 'source-file'));
    if (typeRoots.size === 0) return 0;

    const reverse = new Map<string, string[]>();
    addReverseEdges(previous, reverse);
    addReverseEdges(current, reverse);
    const fromTypes = reachableDependents([...typeRoots], reverse);
    let priorMatchContents: Map<string, string> | undefined;
    let currentMatchContents: Map<string, string> | undefined;
    const otherRoots = plan.changed_roots.filter(id => {
        if (typeRoots.has(id)) return false;
        const before = previous.nodes[id];
        const after = current.nodes[id];
        // Existing capabilities and matches also hash upstream inputs. Count
        // those hash changes through their inputs, while retaining structural
        // changes and all other changed roots as independent causes.
        const derived = after?.kind === 'generator-capability' || after?.kind === 'view-capability'
            || after?.kind === 'match-tuple';
        if (!derived || before?.kind !== after.kind || !sameStrings(before.dependencies, after.dependencies)
            || !fromTypes.has(id)) return true;
        if (after.kind !== 'match-tuple') return false;

        // A tuple hash also depends on the admitted plan. Keep an actual plan
        // content change as an independent cause even if its edges are intact.
        priorMatchContents ??= matchContentHashes(previous);
        currentMatchContents ??= matchContentHashes(current);
        const priorContent = priorMatchContents.get(before.input_hash);
        return priorContent === undefined || priorContent !== currentMatchContents.get(after.input_hash);
    });
    const fromOtherChanges = reachableDependents(otherRoots, reverse);

    let images = 0;
    for (const id of plan.affected_nodes) {
        if (current.nodes[id]?.kind === 'image' && previous.nodes[id]?.kind === 'image'
            && fromTypes.has(id) && !fromOtherChanges.has(id)) images++;
    }
    return images;
}

function topologicalSchedule(
    snapshot: DependencyGraphSnapshot,
    affected: ReadonlySet<string>
): {schedule: string[]; edgeVisits: number} {
    const indegree = new Map<string, number>();
    const dependents = new Map<string, string[]>();
    let edgeVisits = 0;
    for (const id of affected) {
        const node = snapshot.nodes[id];
        if (!node) continue;
        let affectedDependencies = 0;
        for (const dependency of node.dependencies) {
            edgeVisits++;
            if (!affected.has(dependency) || !snapshot.nodes[dependency]) continue;
            affectedDependencies++;
            const children = dependents.get(dependency);
            if (children) children.push(id);
            else dependents.set(dependency, [id]);
        }
        indegree.set(id, affectedDependencies);
    }

    const ready = radixSortUtf8([...indegree.entries()]
        .filter(([, count]) => count === 0)
        .map(([id]) => id));
    const schedule: string[] = [];
    let cursor = 0;
    while (cursor < ready.length) {
        const id = ready[cursor++];
        schedule.push(id);
        for (const dependent of dependents.get(id) ?? []) {
            edgeVisits++;
            const next = indegree.get(dependent)! - 1;
            indegree.set(dependent, next);
            if (next === 0) ready.push(dependent);
        }
    }
    if (schedule.length !== indegree.size) {
        throw new Error('The affected dependency graph contains a cycle.');
    }
    return {schedule, edgeVisits};
}

/**
 * Computes the reverse affected closure using both snapshots. Previous edges
 * are required so removal or rewiring cannot strand a formerly dependent node.
 */
export function planDependencyDelta(
    previous: DependencyGraphSnapshot | null,
    current: DependencyGraphSnapshot
): DependencyDeltaPlan {
    if (!snapshotIsSupported(current)) {
        throw new Error('Current dependency graph has an unsupported schema, epoch, or completion state.');
    }
    const clean = !previous || !snapshotIsSupported(previous);
    const changedRoots = new Set<string>();
    const removed = new Set<string>();

    if (clean) {
        for (const id of Object.keys(current.nodes)) changedRoots.add(id);
        if (previous) {
            for (const id of Object.keys(previous.nodes)) {
                if (!current.nodes[id]) removed.add(id);
            }
        }
    } else {
        for (const [id, node] of Object.entries(current.nodes)) {
            const oldNode = previous.nodes[id];
            if (!oldNode || nodeChanged(oldNode, node)) changedRoots.add(id);
        }
        for (const id of Object.keys(previous.nodes)) {
            if (!current.nodes[id]) {
                changedRoots.add(id);
                removed.add(id);
            }
        }
    }

    const reverse = new Map<string, string[]>();
    let indexedEdges = addReverseEdges(current, reverse);
    if (previous) indexedEdges += addReverseEdges(previous, reverse);

    const affected = new Set<string>();
    const causes = new Map<string, DependencyCause>();
    const queue = [
        ...radixSortUtf8([...removed]),
        ...radixSortUtf8([...changedRoots].filter(id => !removed.has(id)))
    ];
    let closureEdgeVisits = 0;
    let cursor = 0;
    while (cursor < queue.length) {
        const id = queue[cursor++];
        if (affected.has(id)) continue;
        affected.add(id);
        const cause = causes.get(id) ?? {root: id};
        causes.set(id, cause);
        for (const dependent of reverse.get(id) ?? []) {
            closureEdgeVisits++;
            if (!causes.has(dependent)) {
                causes.set(dependent, {
                    root: cause.root,
                    via: id
                });
            }
            if (!affected.has(dependent)) queue.push(dependent);
        }
    }

    const currentAffected = new Set([...affected].filter(id => current.nodes[id]));
    const reuseNodes = radixSortUtf8(Object.keys(current.nodes).filter(id => !currentAffected.has(id)));
    const reusableOutputs: Record<string, ContentAddressedOutput> = {};
    if (previous && !clean) {
        for (const id of reuseNodes) {
            const output = previous.nodes[id]?.output;
            if (output) reusableOutputs[id] = output;
        }
    }
    const causeEntries = radixSortUtf8([...currentAffected])
        .map(id => [id, causes.get(id)!] as const);
    const scheduled = topologicalSchedule(current, currentAffected);
    return {
        clean,
        changed_roots: radixSortUtf8([...changedRoots]),
        removed_nodes: radixSortUtf8([...removed]),
        affected_nodes: radixSortUtf8([...currentAffected]),
        rebuild_nodes: [...scheduled.schedule],
        reuse_nodes: reuseNodes,
        reusable_outputs: reusableOutputs,
        schedule: scheduled.schedule,
        causes: Object.fromEntries(causeEntries),
        work: {
            current_nodes: Object.keys(current.nodes).length,
            previous_nodes: previous ? Object.keys(previous.nodes).length : 0,
            indexed_edges: indexedEdges,
            closure_edge_visits: closureEdgeVisits,
            schedule_edge_visits: scheduled.edgeVisits
        }
    };
}

export function explainAffectedNode(plan: DependencyDeltaPlan, nodeId: string): string | null {
    if (!plan.causes[nodeId]) return null;
    const reversed: string[] = [];
    const visited = new Set<string>();
    let current: string | undefined = nodeId;
    while (current) {
        if (visited.has(current)) throw new Error(`Causal path for ${nodeId} contains a cycle.`);
        visited.add(current);
        reversed.push(current);
        current = plan.causes[current]?.via;
    }
    return reversed.reverse().join(' -> ');
}
