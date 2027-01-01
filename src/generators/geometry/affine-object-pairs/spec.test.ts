import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {AffineObjectPairsGeneratorSchema} from './spec.ts';

it('resolves skew lines and distinguishes line-plane containment from coincident planes', () => {
    const resolve = AffineObjectPairsGeneratorSchema.profile[1];
    expect(resolve([Area.SkewLines, Area.LineParametrization, Scope.ThreeDimensional])).toBe('line3-skew');
    expect(resolve([Area.SetInclusion, Area.LineParametrization, Area.NormalVectorEquation, Scope.ThreeDimensional])).toBe('line-plane-contained');
    expect(resolve([Area.SetEquality, Area.NormalVectorEquation, Scope.ThreeDimensional])).toBe('plane-plane-equal');
});
