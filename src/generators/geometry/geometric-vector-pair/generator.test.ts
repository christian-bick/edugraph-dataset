import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

describe('geometric vector pairs', () => {
    it.each(['head-to-tail', 'parallelogram', 'difference', 'compare', 'polar', 'inverse'] as const)(
        'preserves vector lengths, orientation and endpoint order for %s', construction => {
            const quadrants = new Set<number>();
            for (let seed = 1; seed <= 80; seed++) {
                setSeed(seed * 7129);
                const {data} = generator.generate({construction});
                const [u, v] = data.first.components, [x, y] = data.second.components;
                expect(Math.abs(u * y - v * x)).toBeGreaterThan(0.5);
                expect(data.sum.components[0]).toBeCloseTo(u + x);
                expect(data.sum.components[1]).toBeCloseTo(v + y);
                expect(data.difference.components[0]).toBeCloseTo(u - x);
                expect(data.difference.components[1]).toBeCloseTo(v - y);
                expect(data.opposite[0]).toBeCloseTo(-x);
                expect(data.opposite[1]).toBeCloseTo(-y);
                expect(data.sum.magnitude).toBeLessThan(data.first.magnitude + data.second.magnitude);
                expect(data.sum.angle).toBeGreaterThanOrEqual(0);
                expect(data.sum.angle).toBeLessThan(360);
                quadrants.add(Math.floor(data.sum.angle / 90));
            }
            expect(quadrants.size).toBe(4);
        });
});
