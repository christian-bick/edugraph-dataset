import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isChartSourceRange} from '../../../types/problem-guards/chart-source-range.ts';
import {ChartSourceRangesGenerator} from './generator.ts';

const generator = new ChartSourceRangesGenerator();
it.each(['observations', 'categories', 'series'] as const)('generates varied valid %s sheets', source => {
    const data = Array.from({length: 32}, (_, seed) => {
        setSeed(seed);
        const {data} = generator.generate({source});
        expect(data.source).toBe(source);
        expect(isChartSourceRange(data)).toBe(true);
        return JSON.stringify(data);
    });
    expect(new Set(data).size).toBeGreaterThan(10);
});

it('rejects missing and unsupported sources', () => {
    expect(() => generator.generate({})).toThrow('Required field "source"');
    expect(() => generator.generate({source: 'other'} as never)).toThrow('Choose');
});
