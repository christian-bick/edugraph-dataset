import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GrowthModelLawsGeneratorSchema} from './spec.ts';

it('retains the mathematical family across contextual and symbolic profiles', () => {
    const resolve = GrowthModelLawsGeneratorSchema.family[1];
    expect(resolve([Area.AffineExpressionDependence, Area.AverageRateOfChange])).toBe('affine');
    expect(resolve([Area.ExponentialExpressionDependence, Area.ExponentLaws])).toBe('exponential');
    expect(resolve([Area.ExponentialExpressionDependence, Area.Equation, Scope.TwoVariables])).toBe('exponential');
});
