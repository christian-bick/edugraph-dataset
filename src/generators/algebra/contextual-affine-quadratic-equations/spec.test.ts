import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ContextualAffineQuadraticEquationsGeneratorSchema} from './spec.ts';

it('resolves both admissible contextual equation families by their labels', () => {
    const resolve = ContextualAffineQuadraticEquationsGeneratorSchema.profile[1];
    expect(resolve([Area.AffineExpressionDependence])).toBe('affine');
    expect(resolve([Area.QuadraticExpressionDependence])).toBe('quadratic');
});
