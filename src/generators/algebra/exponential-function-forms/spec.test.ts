import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import generator from './generator.ts';
import {ExponentialFunctionFormsGeneratorSchema, spec} from './spec.ts';

it('resolves the ordinary and fractional-exponent forms from the approved algebra labels', () => {
    expect(spec.generalLabels).toEqual([Area.ExponentialExpressionDependence, Area.ExponentialRewriting, Area.ExponentLaws]);
    const [labels, resolve, alternatives] = ExponentialFunctionFormsGeneratorSchema.givenPeriod;
    expect(labels).toEqual([Scope.FractionExponent]);
    expect(alternatives).toEqual([[], [Scope.FractionExponent]]);
    expect(generator.generate({givenPeriod: resolve([])}).data.givenPeriod).toBe('within-year');
    expect(generator.generate({givenPeriod: resolve([Scope.FractionExponent])}).data.givenPeriod).toBe('year');
});
