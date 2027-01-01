import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {NonlinearContextRulesGeneratorSchema} from './spec.ts';

it('keeps the extrema, growth and fixed-product mathematical profiles distinct', () => {
    const resolve = NonlinearContextRulesGeneratorSchema.family[1];
    expect(resolve([Area.QuadraticExpressionDependence, Area.FunctionExtrema])).toBe('quadratic');
    expect(resolve([Area.ExponentialExpressionDependence])).toBe('exponential');
    expect(resolve([Area.InverseProportionalDependence])).toBe('inverse');
});
