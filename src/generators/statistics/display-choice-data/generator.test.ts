import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {DisplayChoiceDataGenerator} from './generator.ts';

it('provides varied complete tables and distinguishes five display goals', () => {
    const generator = new DisplayChoiceDataGenerator();
    const charts = new Set<string>(), inputs = new Set<string>();
    for (let seed = 0; seed < 80; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate();
        charts.add(data.chart);
        inputs.add(JSON.stringify(data.rows));
        expect(data.rows.length).toBeGreaterThanOrEqual(4);
        expect(data.rows.every(row => Number.isInteger(row.value) && row.value > 0)).toBe(true);
        expect(new Set(data.rows.map(row => row.label)).size).toBe(data.rows.length);
        expect(data.goal.length * data.evidence.length * data.alternative.length).toBeGreaterThan(0);
    }
    expect(charts).toEqual(new Set(['Bar chart', 'Pie chart', 'Line graph', 'Histogram', 'Box plot']));
    expect(inputs.size).toBeGreaterThan(15);
});
