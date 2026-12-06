import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {SampleDistributionOverlapGenerator} from './generator.ts';

it.each([
    ['mean-mad', [Area.ArithmeticMean, Area.MeanAbsoluteDeviation]],
    ['median-iqr', [Area.Median, Area.InterquartileRange]]
] as const)('resolves exact %s overlap comparisons', (statistics, pair) => {
    const labels = [Area.Difference, Area.Division, ...pair];
    const sample = generateWithLabels(new SampleDistributionOverlapGenerator(), labels);
    expect(sample?.data).toMatchObject({profile: 'spread-scaled-overlap', statistics});
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});
