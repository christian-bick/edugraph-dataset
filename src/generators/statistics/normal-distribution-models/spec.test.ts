import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {NormalDistributionModelsGeneratorSchema} from './spec.ts';

it('selects fitting, shape assessment and cumulative areas by their exact claims', () => {
    const resolve = NormalDistributionModelsGeneratorSchema.profile[1];
    expect(resolve([Area.ArithmeticMean, Area.DataStandardDeviation, Area.ParameterEstimation])).toBe('fit');
    expect(resolve([Area.EmpiricalDistributionShape])).toBe('assess');
    expect(resolve([Area.CumulativeDistributionFunction, Area.PercentageEquivalence])).toBe('area');
});
