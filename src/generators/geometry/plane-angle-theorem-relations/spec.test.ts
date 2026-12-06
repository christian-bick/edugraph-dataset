import {Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {PlaneAngleTheoremRelationsGenerator} from './generator.ts';

describe('PlaneAngleTheoremRelations capabilities', () => {
    it.each([
        [[Area.TriangleAngleSum], 'angle-sum'],
        [[Area.TriangleExteriorAngleTheorem], 'exterior-angle'],
        [[Area.ParallelTransversalAngleTheorem], 'parallel-transversal'],
        [[Area.AATriangleSimilarity], 'aa']
    ] as const)('resolves %s', (labels, expected) => {
        const problem = generateWithLabels(new PlaneAngleTheoremRelationsGenerator(), [...labels]);
        expect(problem?.data.theorem).toBe(expected);
    });
});
