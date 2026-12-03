import {radixSortUtf8} from './content-identity.ts';
import type {DependencyDeltaPlan} from './dependency-planner.ts';

export type DatasetExecutionPlan = Omit<DependencyDeltaPlan, 'reusable_outputs'>;
export const DATASET_GENERATION_BUNDLE_SCHEMA_VERSION = 2;

interface DatasetExecutionLog {
    schema_version: 1;
    clean: boolean;
    node_ids: string[];
    changed_roots: number[];
    removed_nodes: number[];
    schedule: number[];
    reuse_nodes: number[];
    causes: Array<[node: number, root: number, via?: number]>;
    work: DatasetExecutionPlan['work'];
}

/** Stores each node ID once, including removed nodes on causal paths. */
export function encodeDatasetExecutionLog(plan: DatasetExecutionPlan): DatasetExecutionLog {
    const nodeIds: string[] = [];
    const refs = new Map<string, number>();
    const ref = (id: string): number => {
        const existing = refs.get(id);
        if (existing !== undefined) return existing;
        const index = nodeIds.length;
        refs.set(id, index);
        nodeIds.push(id);
        return index;
    };
    return {
        schema_version: 1,
        clean: plan.clean,
        node_ids: nodeIds,
        changed_roots: plan.changed_roots.map(ref),
        removed_nodes: plan.removed_nodes.map(ref),
        schedule: plan.schedule.map(ref),
        reuse_nodes: plan.reuse_nodes.map(ref),
        causes: Object.entries(plan.causes).map(([id, {root, via}]) =>
            via === undefined ? [ref(id), ref(root)] : [ref(id), ref(root), ref(via)]),
        work: plan.work
    };
}

export function decodeDatasetExecutionLog(bytes: Buffer): DatasetExecutionPlan {
    const log = JSON.parse(bytes.toString('utf-8')) as DatasetExecutionLog;
    if (log?.schema_version !== 1) throw new Error('Unsupported dataset execution log schema.');
    if (typeof log.clean !== 'boolean' || !Array.isArray(log.node_ids)
        || !log.work || ![
            log.work.current_nodes, log.work.previous_nodes, log.work.indexed_edges,
            log.work.closure_edge_visits, log.work.schedule_edge_visits
        ].every(value => Number.isSafeInteger(value) && value >= 0)) {
        throw new Error('Invalid header in dataset execution log.');
    }
    const node = (index: number): string => {
        const id = log.node_ids[index];
        if (!Number.isInteger(index) || typeof id !== 'string' || id.length === 0) {
            throw new Error('Invalid node reference in dataset execution log.');
        }
        return id;
    };
    const schedule = log.schedule.map(node);
    return {
        clean: log.clean,
        changed_roots: log.changed_roots.map(node),
        removed_nodes: log.removed_nodes.map(node),
        affected_nodes: radixSortUtf8(schedule),
        rebuild_nodes: [...schedule],
        reuse_nodes: log.reuse_nodes.map(node),
        schedule,
        causes: Object.fromEntries(log.causes.map(([id, root, via]) =>
            [node(id), {root: node(root), ...(via === undefined ? {} : {via: node(via)})}])),
        work: log.work
    };
}
