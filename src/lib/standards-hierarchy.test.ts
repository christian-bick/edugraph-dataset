import {describe, expect, it} from 'vitest';
import type {SourceNode} from '../types/standards.ts';
import {createHierarchy, sourceLeaves} from './standards-hierarchy.ts';

const selection = {standard: 'kmk', dimension: 'content'} as const;
const root: SourceNode = {
    id: 'one', notation: '1', kind: 'stage', description: 'First stage', parent: null,
    children: ['two'], scored: false, searchable: false, applicability: {stage: 'Primary', edition: '2022'}
};
const child: SourceNode = {
    ...root, parent: 'one', kind: 'requirement', id: 'two', sourceId: 'original',
    children: [], scored: true, searchable: true, connections: {related: ['one']}
};
const build = (nodes: SourceNode[], defaultRoot = 'one') => createHierarchy(selection, nodes, ['one'], defaultRoot);

describe('standards hierarchy', () => {
    it('traverses primary edges only', () => {
        expect(sourceLeaves(build([root, child]))).toEqual([child]);
    });

    it('rejects duplicate IDs, invalid cross-links and non-terminal scoring', () => {
        expect(() => build([root, child, child])).toThrow('Duplicate local');
        expect(() => build([{...root, sourceId: 'original'}, child])).toThrow('Duplicate external');
        expect(() => build([root, {...child, connections: {link: ['missing']}}])).toThrow('Unknown reference');
        expect(() => build([{...root, scored: true}, child])).toThrow('terminal');
    });

    it('rejects invalid roots, broken edges, cycles and orphans', () => {
        expect(() => build([], 'missing')).toThrow('default root');
        expect(() => build([root])).toThrow('Invalid source link');
        expect(() => build([root, {...child, parent: null}])).toThrow('Invalid source link');
        expect(() => build([root, {...child, children: ['one'], scored: false}])).toThrow('Cycle');
        expect(() => build([root, child, {...child, id: 'three'}])).toThrow('Unreachable');
    });
});
