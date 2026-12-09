import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {RightTriangleRatioRelationsGeneratorSchema} from './spec.ts';

it('keeps special, identity and applied contracts distinct', () => {
    const resolve = RightTriangleRatioRelationsGeneratorSchema.profile[1];
    expect(resolve([Area.RightTriangle, Area.Sine, Scope.RadianScale])).toEqual({ratio: 'sine', family: 'special'});
    expect(resolve([Area.RightTriangle, Area.ComplementaryAngleIdentities])).toEqual({ratio: 'sine', family: 'cofunction'});
    expect(resolve([Area.ComplementaryAngleIdentities])).toEqual({ratio: 'sine', family: 'acute-measure'});
    expect(resolve([Area.RightTriangle, Area.PythagoreanTheorem, Area.Tangent])).toEqual({ratio: 'tangent', family: 'generic'});
});
