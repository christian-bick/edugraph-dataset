import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {PythagoreanLengthRelationsGenerator} from './generator.ts';

describe('PythagoreanLengthRelations capabilities', () => {
    it.each([
        [[Area.RightTriangle, Area.LengthCalculation, Scope.TwoDimensional], 'plane'],
        [[Area.RightTriangle, Area.LengthCalculation, Scope.ThreeDimensional], 'space'],
        [[Area.CoordinateDistance], 'coordinate']
    ] as const)('resolves %s', (labels, expected) => {
        const problem = generateWithLabels(new PythagoreanLengthRelationsGenerator(), [Area.PythagoreanTheorem, ...labels]);
        expect(problem?.data.context).toBe(expected);
    });
});
