import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {ccssHierarchy} from './ccss-hierarchy.ts';
import {readCanonicalStandardsTree} from './standards-source.ts';
import {sourceLeaves} from './standards-hierarchy.ts';

const tree = readCanonicalStandardsTree(fileURLToPath(new URL('../..', import.meta.url)));
const records = Object.values(tree.standardsMap);
const hierarchy = ccssHierarchy(tree);

describe('CCSS Content projection', () => {
    it('preserves the full set of scored IDs, including Modeling and nested leaves', () => {
        const ids = sourceLeaves(hierarchy).map(n => n.id);
        expect(ids).toHaveLength(467);
        expect(ids.sort()).toEqual(records.filter(n => n.children?.length === 0).map(n => n.id).sort());
        expect(hierarchy.nodes.M).toMatchObject({kind: 'category', scored: true, parent: 'HS'});
        expect(hierarchy.nodes['K.CC.B.4']).toMatchObject({
            scored: false, searchable: true, children: ['K.CC.B.4a', 'K.CC.B.4b', 'K.CC.B.4c']
        });
        expect(hierarchy.nodes['A-SSE.A.1']).toMatchObject({modeling: true, aspects: tree.standardsMap['A-SSE.A.1'].aspects});
    });

    it('preserves the original browse and search orders and descriptions', () => {
        const nodes = Object.values(hierarchy.nodes);
        expect(nodes.filter(n => n.searchable).map(n => [n.id, n.description])).toEqual(
            records.filter(n => n.level === 'Standard').map(n => [n.id, n.description]));
        for (const [index, groups] of Object.values(tree.tree).entries()) {
            const expected = Object.values(groups).flatMap(group =>
                Object.values(group.domains).flatMap(domain => domain.clusters.flatMap(cluster =>
                    cluster.standards.flatMap(item => item.subStandards.length ? item.subStandards.map(n => n.id) : [item.id]))));
            const actual = sourceLeaves(hierarchy, {root: hierarchy.roots[index]});
            expect(actual.filter(n => n.kind !== 'category').map(n => n.id)).toEqual(expected);
        }
    });

    it('rejects disagreements between navigation and the source map', () => {
        const invalid = structuredClone(tree);
        invalid.standardsMap['K.CC.B.4'].children!.push('K.CC.B.4a');
        expect(() => ccssHierarchy(invalid)).toThrow('Inconsistent CCSS');
        invalid.standardsMap['K.CC.B.4'].children = [];
        expect(() => ccssHierarchy(invalid)).toThrow('Inconsistent CCSS');
        delete invalid.standardsMap['K.CC.B.4'];
        expect(() => ccssHierarchy(invalid)).toThrow('misplaced CCSS');
        expect(() => ccssHierarchy({...tree, tree: {Unknown: {}}})).toThrow('Missing CCSS grade');
    });
});
