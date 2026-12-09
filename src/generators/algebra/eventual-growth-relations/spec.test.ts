import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {EventualGrowthRelationsGeneratorSchema} from './spec.ts';

it('chooses affine, quadratic or higher-degree comparisons', () => {
    const resolve = EventualGrowthRelationsGeneratorSchema.profile[1];
    expect(resolve([Area.AffineExpressionDependence])).toBe('affine');
    expect(resolve([Area.QuadraticExpressionDependence])).toBe('quadratic');
    expect(resolve([Area.PolynomialExpressionDependence])).toBe('higher-degree');
});
