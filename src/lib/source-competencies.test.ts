import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {readStandardsHierarchy} from './standards-registry.ts';
import {findStandardIdForTarget, indexSourceCompetencies, readSourceCompetencies, sourceCompetencies} from './source-competencies.ts';
import {createWorkCounters} from './work-counters.ts';

const root = fileURLToPath(new URL('../..', import.meta.url));
const hierarchy = readStandardsHierarchy(root, {standard: 'kmk'});

describe('raw source competency identities', () => {
    it('reports overlapping leaf prefixes and repeated IDs separately from unrelated labels', () => {
        const ids = ['one', 'one-two', 'other'];
        const counters = createWorkCounters();
        const repeated = {id: 'other-forms~a', labels: ['a']};
        const result = indexSourceCompetencies(hierarchy, ids, {
            targets: [repeated, {...repeated, labels: ['b']}, {...repeated, id: 'one-two-sum~a'},
                {...repeated, id: 'oneX-unknown~a'}],
            implementationTodos: [], ontologyTodos: [], beyondScope: []
        }, counters);
        expect(result.ambiguous).toEqual(['other-forms~a', 'one-two-sum~a']);
        expect(result.unresolved).toEqual([...result.ambiguous, 'oneX-unknown~a']);
        expect(findStandardIdForTarget('one-two-sum', ids, counters)).toBe('one-two');
        expect(findStandardIdForTarget('other', ids, counters)).toBe('other');
        expect(findStandardIdForTarget('oneX', ids, counters)).toBeNull();
        expect(counters.get('coverage.standard_indices')).toBe(1);
        expect(counters.get('coverage.target_standard_lookups')).toBe(7);
    });

    it('retains equivalent permutations on separate leaves, packages, exclusions and unresolved IDs', () => {
        const leaf = 'KMK.P22.i1.b2r';
        const second = 'KMK.P22.i1.f5x';
        const target = {id: leaf + '-forms~a', labels: ['b', 'a', 'a']};
        const {competencies, unresolved} = sourceCompetencies(hierarchy, {
            targets: [target, {...target, id: leaf + '-forms~b', labels: ['c']},
                {...target, id: second + '-count~a'}, target, {...target, id: leaf + 'x-invalid'}],
            implementationTodos: [{...target, id: leaf + '-other~a', implementation: {
                id: 'example', description: 'example', generators: [], views: []
            }}],
            ontologyTodos: [{standardId: leaf, title: 'gap', description: '', ontology: {
                id: 'gap-package', description: 'example', changes: []
            }}],
            beyondScope: [{standardId: leaf, title: 'excluded', description: ''},
                {standardId: hierarchy.defaultRoot, title: 'non-terminal', description: ''}]
        });
        expect(unresolved).toEqual([target.id, leaf + 'x-invalid', hierarchy.defaultRoot]);
        expect(competencies.map(item => item.disposition)).toEqual(['active', 'active', 'implementation', 'ontology', 'beyondScope']);
        expect(competencies[0]).toMatchObject({
            standard: 'kmk', dimension: 'content', leafId: leaf, definition: leaf + '-forms',
            permutations: [{id: target.id, labelKey: '["a","b"]'}, {id: leaf + '-forms~b', labelKey: '["c"]'}]
        });
        expect(competencies[1].leafId).toBe(second);
        expect(competencies[2].packageId).toBe('example');
        expect(competencies[3].packageId).toBe('gap-package');
    });

    it('can inspect a registered source without creating a spec module', async () => {
        expect(await readSourceCompetencies(hierarchy, root + '/absent')).toEqual({competencies: [], unresolved: []});
    });
});
