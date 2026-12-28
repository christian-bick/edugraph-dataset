import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {kmkHierarchy, kmkId, notationPath, readKmkSource, type KmkSource} from './kmk-source.ts';
import {sourceLeaves} from './standards-hierarchy.ts';

const source = readKmkSource(fileURLToPath(new URL('../..', import.meta.url)));
const tree = kmkHierarchy(source);
const leaves = sourceLeaves(tree);

describe('pinned KMK Content inventory', () => {
    it('agrees in order and applicability with the independent 205-row research inventory', () => {
        const csv = readFileSync(new URL('../../docs/plan/iqb/crosswalk.csv', import.meta.url), 'utf8');
        const expected = csv.trim().split(/\r?\n/).slice(1).map(row => {
            const [stage, edition, , notation, level, alternative] = row.slice(1).split('","');
            const uri = row.match(/"(https:\/\/w3id\.org\/iqb\/[^"]+)"/)![1];
            return [stage, edition, notation, level.toLowerCase(), alternative, uri];
        });
        expect(leaves.map(({applicability: a, notation, sourceId}) => [
            a.stage, a.edition, a.stage + ' ' + notation, a.level ?? '', a.alternative ?? '', sourceId
        ])).toEqual(expected);
        expect(tree.roots.map(root => sourceLeaves(tree, {root}).length)).toEqual([46, 52, 60, 47]);
        expect(new Set(leaves.map(node => node.sourceId)).size).toBe(205);
        expect(Object.values(tree.nodes).filter(node => node.kind === 'strand')).toHaveLength(20);
        expect(tree.nodes['KMK.P22.i1.b2r']).toMatchObject({
            notation: '1.1.2', sourceId: 'https://w3id.org/iqb/v10/i1/b2r'
        });
    });

    it('retains shared wordings, reused suffixes, numbering gaps and cross-links', () => {
        const [, esa, msa] = source.schemes;
        const byLabel = new Map(esa.concepts.map(item => [item.labelSha256, item.uri]));
        const shared = msa.concepts.filter(item => item.notation.includes('.') && byLabel.has(item.labelSha256));
        expect(shared).toHaveLength(24);
        for (const item of shared) expect(byLabel.get(item.labelSha256)).not.toBe(item.uri);
        expect(tree.nodes['KMK.ESA22.ie.f5h'].description).not.toBe(tree.nodes['KMK.MSA22.im.f5h'].description);
        for (const scheme of [esa, msa]) {
            expect(scheme.concepts.map(item => item.notation)).not.toContain('1.16');
            expect(scheme.concepts.map(item => item.notation)).toContain('1.17');
        }
        expect(leaves.filter(item => item.connections?.related.includes('KMK.P22.i1.s3g'))
            .map(item => item.notation)).toEqual(['1.2.6', '2.1.2', '4.3.3', '5.1.4']);
    });

    it('selects separate basic and advanced paths and both pairs of alternatives', () => {
        const root = tree.roots[3];
        const all = sourceLeaves(tree, {root});
        expect(all.filter(item => item.applicability.level === 'both')).toHaveLength(35);
        expect(all.filter(item => item.applicability.level === 'advanced')).toHaveLength(12);
        const basic = sourceLeaves(tree, {root, course: {level: 'basic', a: 'A1', b: 'B1'}});
        const advanced = sourceLeaves(tree, {root, course: {level: 'advanced', a: 'A2', b: 'B2'}});
        expect(basic).toHaveLength(33);
        expect(advanced).toHaveLength(43);
        expect(advanced.flatMap(n => n.applicability.alternative ?? [])).toEqual(['A2', 'A2', 'A2', 'A2', 'B2']);
        expect(() => sourceLeaves(tree, {root: 'Grade 4'})).toThrow('Unknown root');
        expect(() => sourceLeaves(tree, {course: {level: 'basic', a: 'A1', b: 'B3' as 'B1'}})).toThrow('Invalid AHR');
    });

    it('rejects broken source provenance, paths, levels, order, relationships and keys', () => {
        const invalid = (mutate: (s: KmkSource) => void, message: string) => {
            const input = structuredClone(source);
            mutate(input);
            expect(() => kmkHierarchy(input)).toThrow(message);
        };
        invalid(s => s.schemes.pop(), 'schema');
        invalid(s => {s.schemes[0].revision = 'latest';}, 'pin');
        invalid(s => {s.schemes[2].revision = '0'.repeat(40);}, 'Conflicting');
        invalid(s => {s.schemes[1].bytes = -1;}, 'provenance');
        invalid(s => {s.schemes[1].license = 'unknown';}, 'provenance');
        invalid(s => {s.schemes[0].concepts = [];}, 'Empty source branch');
        invalid(s => {s.schemes[3].concepts[3].level = 'advanced';}, 'applicability');
        invalid(s => {s.schemes[0].concepts[2].summary = '';}, 'description');
        invalid(s => {s.schemes[0].concepts[3].notation = '1.1.1';}, 'unordered');
        invalid(s => {s.schemes[0].concepts[3].parent = s.schemes[0].uri;}, 'parent');
        invalid(s => {s.schemes[0].concepts[3].uri = s.schemes[0].concepts[2].uri;}, 'Duplicate IQB ID');
        invalid(s => {s.notes[0].source = 'missing';}, 'editorial');
        invalid(s => {s.notes[0].related = ['missing'];}, 'cross-link');
        expect(() => kmkId(source.schemes[2], source.schemes[1].uri + 'f5h')).toThrow('concept URI');
        expect(() => notationPath('AHR', '1.2.3')).toThrow('notation');
    });
});
