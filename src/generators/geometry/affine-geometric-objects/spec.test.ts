import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {AffineGeometricObjectsGeneratorSchema} from './spec.ts';

it('distinguishes a planar line from an equation with a given spatial normal', () => {
    const resolve = AffineGeometricObjectsGeneratorSchema.profile[1];
    expect(resolve([Area.LineParametrization, Area.VectorComponents, Scope.TwoDimensional])).toBe('line-2d');
    expect(resolve([Area.NormalVector, Area.NormalVectorEquation, Scope.ThreeDimensional])).toBe('plane-normal');
});
