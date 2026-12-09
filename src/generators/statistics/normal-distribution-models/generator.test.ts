import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('fits positive scales and samples appropriate and inappropriate empirical shapes', () => {
    const shapes = new Set<string>();
    const intervals = new Set<string>();
    for (let seed = 1; seed <= 45; seed++) {
        setSeed(3407 * seed);
        const area = generator.generate({profile: 'area'}).data;
        const {standardDeviation, values, mean} = area.summary;
        expect(values.reduce((sum, value) => sum + value, 0) / values.length).toBe(mean);
        expect(standardDeviation ** 2).toBe(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
        expect(standardDeviation).toBeGreaterThan(0);
        const assessment = generator.generate({profile: 'assess'}).data;
        shapes.add(assessment.shape);
        intervals.add(area.interval.kind);
        expect(area.interval.upperZ).toBeGreaterThan(area.interval.lowerZ);
    }
    expect(shapes).toEqual(new Set(['bell-shaped', 'right-skewed', 'two-peaked']));
    expect(intervals).toEqual(new Set(['below', 'above', 'between']));
});
