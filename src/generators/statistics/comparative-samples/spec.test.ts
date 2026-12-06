import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ComparativeSamplesGenerator} from './generator.ts';

it.each([
    ['mean-mad', [Area.ArithmeticMean, Area.MeanAbsoluteDeviation]],
    ['median-iqr', [Area.Median, Area.InterquartileRange]]
] as const)('resolves exact %s independent-sample comparisons', (statistics, pair) => {
    const labels = [Area.StatisticalPopulation, Area.SimpleRandomSampling, ...pair];
    const sample = generateWithLabels(new ComparativeSamplesGenerator(), labels);
    expect(sample?.data).toMatchObject({profile: 'independent-population-samples', statistics});
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});
