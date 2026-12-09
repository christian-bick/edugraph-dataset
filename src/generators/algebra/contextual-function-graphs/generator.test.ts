import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ContextualFunctionGraphsGenerator} from './generator.ts';

it('constructs exact witnesses for all eight named contextual features', () => {
    const generator = new ContextualFunctionGraphsGenerator();
    const starts = new Set<number>();
    for (let seed = 0; seed <= 30; seed++) {
        setSeed(4913 * seed);
        for (const feature of ['zero', 'initial', 'monotonicity', 'sign', 'extremum', 'symmetry', 'end', 'period'] as const) {
            const {data} = generator.generate({feature});
            const {points, cutoff, start, level, closesAt} = data;
            expect(data.feature).toBe(feature);
            expect(points[0]?.x).toBe(start);
            expect(points.at(-1)?.x).toBe(closesAt);
            if (feature === 'zero' || feature === 'sign') {
                expect(points[cutoff]?.y).toBe(0);
                expect(points[cutoff - 1]?.y).toBeLessThan(0);
                expect(points[cutoff + 1]?.y).toBeGreaterThan(0);
            }
            if (feature === 'initial') starts.add(start);
            if (feature === 'extremum' || feature === 'symmetry' || feature === 'monotonicity') {
                expect(points[cutoff]?.y).toBe(Math.max(...points.map(point => point.y)));
                expect(points[cutoff - 1]?.y).toBe(points[cutoff + 1]?.y);
            }
            if (feature === 'period') {
                expect(points.slice(0, 2 * cutoff + 1).map(point => point.y))
                    .toEqual(points.slice(2 * cutoff).map(point => point.y));
            }
            if (feature === 'end') {
                for (let i = 1; i < points.length; i++) expect(points[i]!.y - level).toBe((points[i - 1]!.y - level) / 2);
            }
        }
    }
    expect(starts).toEqual(new Set([0, 1]));
});
