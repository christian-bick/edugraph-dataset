import {Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {PythagoreanProofRelationsGenerator} from './generator.ts';

describe('PythagoreanProofRelations capabilities', () => {
    it.each([
        [[Area.ShapeDecomposition, Area.AreaCalculation], 'forward'],
        [[Area.SSSTriangleCongruence], 'converse']
    ] as const)('resolves %s', (labels, expected) => {
        const problem = generateWithLabels(new PythagoreanProofRelationsGenerator(), [Area.PythagoreanTheorem, ...labels]);
        expect(problem?.data.direction).toBe(expected);
    });
});
