import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

const sin = (d: number) => Math.sin(d * Math.PI / 180);
const cos = (d: number) => Math.cos(d * Math.PI / 180);

describe('trigonometric triangle relations', () => {
    it.each(['area', 'sines', 'cosines'] as const)('checks the %s triangle laws for all three triangle families', law => {
        for (const triangle of ['right', 'acute', 'obtuse'] as const) {
            for (let seed = 1; seed <= 36; seed++) {
                setSeed(seed * 7129);
                const {data} = generator.generate({law, triangle, unknown: 'any'});
                const [a, b, c] = data.sides, [A, B, C] = data.angles;
                const [p, q, r] = data.vertices;
                expect(Math.hypot(q[0] - r[0], q[1] - r[1])).toBeCloseTo(a);
                expect(Math.hypot(p[0] - r[0], p[1] - r[1])).toBeCloseTo(b);
                expect(Math.hypot(q[0] - p[0], q[1] - p[1])).toBeCloseTo(c);
                expect(a / sin(A)).toBeCloseTo(b / sin(B));
                expect(a / sin(A)).toBeCloseTo(c / sin(C));
                expect(a * a).toBeCloseTo(b * b + c * c - 2 * b * c * cos(A));
                expect(r[1]).toBeCloseTo(b * sin(A));
                expect(r[0]).toBe(data.altitudeFoot[0]);
                expect(data.altitudeFoot[1]).toBe(0);
                expect(A + B + C).toBeCloseTo(180);
                if (triangle === 'right') expect(A).toBe(90);
                if (triangle === 'acute') expect(Math.max(A, B, C)).toBeLessThan(90);
                if (triangle === 'obtuse') expect(data.altitudeFoot[0]).toBeLessThan(0);
                if (law === 'sines') expect(B).toBeLessThan(90);
            }
        }
    });

    it('requires a selected law, triangle type and unknown', () => expect(() => generator.generate({})).toThrow());
});
