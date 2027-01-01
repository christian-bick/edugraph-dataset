import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ContextualFunctionWorkspaceGeneratorSchema} from './spec.ts';

it('selects the three mathematical families independently of graphing settings', () => {
    const resolve = ContextualFunctionWorkspaceGeneratorSchema.family[1];
    expect(resolve([Area.AffineExpressionDependence])).toBe('linear');
    expect(resolve([Area.QuadraticExpressionDependence])).toBe('quadratic');
    expect(resolve([Area.ExponentialExpressionDependence])).toBe('exponential');
});
