import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ComparativeNumericalDistributionsGeneratorSchema} from './spec.ts';

it('resolves mean with standard deviation or median with IQR and handles the extreme observation independently', () => {
    const {comparison, extreme} = ComparativeNumericalDistributionsGeneratorSchema;
    expect(comparison[1]([Area.EmpiricalDistributionShape, Area.ArithmeticMean, Area.DataStandardDeviation])?.statistics).toBe('mean-sd');
    expect(comparison[1]([Area.EmpiricalDistributionShape, Area.Median, Area.InterquartileRange])?.statistics).toBe('median-iqr');
    expect(extreme[1]([Area.StatisticalOutlier])).toBe(true);
    expect(extreme[1]([])).toBe(false);
});
