import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ChartSourceRangesGeneratorSchema} from './spec.ts';

it('reuses raw numerical observations across counts and summaries without assigning a chart format', () => {
    const resolve = ChartSourceRangesGeneratorSchema.source[1];
    expect(resolve([Area.FrequencyDistribution])).toBe('observations');
    expect(resolve([Area.Median, Area.Quartile])).toBe('observations');
    expect(resolve([Area.RelativeFrequency])).toBe('categories');
    expect(resolve([Area.StatisticalVariable])).toBe('series');
});
