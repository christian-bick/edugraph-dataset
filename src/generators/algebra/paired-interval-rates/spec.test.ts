import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {PairedIntervalRatesGeneratorSchema} from './spec.ts';

it('uses the requested nonlinear comparison family', () => {
    const resolve = PairedIntervalRatesGeneratorSchema.comparison[1];
    expect(resolve([Area.QuadraticExpressionDependence])).toBe('quadratic');
    expect(resolve([Area.InverseProportionalDependence])).toBe('inverse');
});
