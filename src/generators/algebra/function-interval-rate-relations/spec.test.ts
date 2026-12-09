import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {FunctionIntervalRateRelationsGeneratorSchema} from './spec.ts';

it('separates the graphical estimate evidence from exact arithmetic', () => {
    const resolve = FunctionIntervalRateRelationsGeneratorSchema.estimated[1];
    expect(resolve([Area.NumericApproximation])).toBe(true);
    expect(resolve([])).toBe(false);
});
