import {fileURLToPath} from 'node:url';
import {expect, it} from 'vitest';
import {readStandardsHierarchy} from './standards-registry.ts';
import {readSourceCompetencies} from './source-competencies.ts';
import {loadTargets} from './spec-catalog.ts';
import {labelSetKey} from './label-set-identity.ts';

it('preserves every raw CCSS permutation and exact label key through the source adapter', async () => {
    const hierarchy = readStandardsHierarchy(fileURLToPath(new URL('../..', import.meta.url)));
    const {competencies, unresolved} = await readSourceCompetencies(hierarchy);
    expect(unresolved).toEqual([]);
    const active = competencies.filter(item => item.disposition === 'active');
    const permutations = active.flatMap(item => item.permutations);
    expect(new Map(permutations.map(item => [item.id, item.labelKey]))).toEqual(
        new Map((await loadTargets('ccss')).map(item => [item.id, labelSetKey(item.labels)])));
    for (const {leafId, definition} of active) {
        expect(hierarchy.nodes[leafId].scored).toBe(true);
        expect(definition.startsWith(leafId + '-')).toBe(true);
    }
});
