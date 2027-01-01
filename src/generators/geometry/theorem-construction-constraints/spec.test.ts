import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {TheoremConstructionConstraintsGeneratorSchema} from './spec.ts';

it('selects separate exact theorem contracts', () => {
    const resolve = TheoremConstructionConstraintsGeneratorSchema.theorem[1];
    expect(resolve([Area.PythagoreanTheorem, Area.RightTriangle])).toBe('pythagoras');
    expect(resolve([Area.SimilarityRelation, Area.Triangle])).toBe('similarity');
});
