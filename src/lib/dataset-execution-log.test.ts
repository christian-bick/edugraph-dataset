import {describe, expect, it} from 'vitest';
import {decodeDatasetExecutionLog, encodeDatasetExecutionLog, type DatasetExecutionPlan} from './dataset-execution-log.ts';

const plan: DatasetExecutionPlan = {
    clean: false,
    changed_roots: ['source:removed'],
    removed_nodes: ['source:removed'],
    affected_nodes: ['pair:demo', 'view:demo'],
    rebuild_nodes: ['view:demo', 'pair:demo'],
    reuse_nodes: ['image:reuse'],
    schedule: ['view:demo', 'pair:demo'],
    causes: {
        'pair:demo': {root: 'source:removed', via: 'view:demo'},
        'view:demo': {root: 'source:removed', via: 'source:removed'}
    },
    work: {current_nodes: 3, previous_nodes: 4, indexed_edges: 2, closure_edge_visits: 2, schedule_edge_visits: 1}
};

describe('dataset execution log', () => {
    it('records each id once and reconstructs the schedule, sets and causal paths', () => {
        const log = encodeDatasetExecutionLog(plan);
        expect(log.node_ids).toEqual(['source:removed', 'view:demo', 'pair:demo', 'image:reuse']);
        expect(log.schedule).toEqual([1, 2]);
        expect(log.causes).toEqual([[2, 0, 1], [1, 0, 0]]);
        expect(log).not.toHaveProperty('affected_nodes');
        expect(log).not.toHaveProperty('rebuild_nodes');
        expect(decodeDatasetExecutionLog(Buffer.from(JSON.stringify(log)))).toEqual(plan);
    });

    it('rejects unsupported log versions and invalid node references', () => {
        const log = encodeDatasetExecutionLog(plan);
        expect(() => decodeDatasetExecutionLog(Buffer.from(JSON.stringify({...log, schema_version: 2}))))
            .toThrow('Unsupported dataset execution log schema');
        expect(() => decodeDatasetExecutionLog(Buffer.from(JSON.stringify({...log, work: {}}))))
            .toThrow('Invalid header');
        expect(() => decodeDatasetExecutionLog(Buffer.from(JSON.stringify({...log, schedule: [-1]}))))
            .toThrow('Invalid node reference');
    });
});
