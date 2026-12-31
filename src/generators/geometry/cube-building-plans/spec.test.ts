import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {CubeBuildingPlansGenerator} from './generator.ts';

it('declares common spatial geometry and exact height context as generator invariants', () => {
    const generator = new CubeBuildingPlansGenerator();
    const mathematicalLabels = [Area.SpatialPosition, Area.Cube, Scope.ThreeDimensional, Scope.Base10, Scope.IntegerNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithZero, Scope.NumbersSmaller5];
    expect(generator.spec.generalLabels).toEqual(mathematicalLabels);
    expect(generateWithLabels(generator, mathematicalLabels)?.data.kind).toBe('cube-building-plan');
});
