import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {FunctionPairFamily} from '../../../types/function-intersection-problems.ts';
import {isFunctionIntersectionProblem} from '../../../types/problem-guards/function-intersection.ts';
import type {FunctionIntersectionProblem} from '../../../types/problems.ts';
import {FunctionIntersectionsGenerator} from './generator.ts';

const generator = new FunctionIntersectionsGenerator();
function residual(data: FunctionIntersectionProblem, x: number) {
    const u = x - data.horizontalShift, k = data.level;
    switch (data.family) {
        case 'linear': return 3 * u - k;
        case 'quadratic':
        case 'touching-quadratic': return u ** 2 - k;
        case 'rational': return k / u - u;
        case 'absolute': return 2 * Math.abs(u) - k;
        case 'exponential': return 2 ** u - k;
        case 'logarithmic': return Math.log2(u) - k;
    }
}

describe('common solutions of two function rules', () => {
    it.each(['approximation', 'correspondence'] as const)('certifies every family and root in the %s profile', profile => {
        const families = new Set<FunctionPairFamily>();
        for (let seed = 0; seed < 180; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isFunctionIntersectionProblem(data)).toBe(true);
            families.add(data.family);
            expect(data.roots).toHaveLength(['rational', 'absolute', 'quadratic'].includes(data.family) ? 2 : 1);
            for (const root of data.roots) {
                expect(Math.abs(residual(data, root.point.x))).toBeLessThan(1e-12);
                expect(root.point.x).toBeGreaterThan(data.domain.lower);
                expect(root.point.x).toBeLessThan(data.domain.upper);
                expect(Math.abs(root.point.y)).toBeLessThan(data.extent);
                const [a, b] = root.refinements.at(-1)!;
                expect(a.x.toFixed(1)).toBe(root.roundedX);
                expect(b.x.toFixed(1)).toBe(root.roundedX);
                for (const [i, [lo, hi]] of root.refinements.entries()) {
                    expect(lo.x).toBeLessThanOrEqual(root.point.x);
                    expect(hi.x).toBeGreaterThanOrEqual(root.point.x);
                    const product = (lo.f! - lo.g) * (hi.f! - hi.g);
                    if (root.manner === 'touching') expect(product).toBeGreaterThan(0);
                    else expect(product).toBeLessThanOrEqual(0);
                    if (i) {
                        const [prevLo, prevHi] = root.refinements[i - 1]!;
                        expect(lo.x).toBeGreaterThanOrEqual(prevLo.x);
                        expect(hi.x).toBeLessThanOrEqual(prevHi.x);
                    }
                }
            }
            for (const row of data.table.filter(row => row.f !== null)) expect(row.f! - row.g).toBeCloseTo(residual(data, row.x), 10);
            if (data.family === 'rational') {
                const pole = data.horizontalShift;
                expect(data.table.find(row => row.x === pole)?.f).toBeNull();
                expect(data.curves.f).toHaveLength(2);
                for (const series of [data.curves.f, data.curves.g]) {
                    expect(series[0]!.every(p => p.x < pole)).toBe(true);
                    expect(series[1]!.every(p => p.x > pole)).toBe(true);
                }
                expect(residual(data, pole - 0.1) * residual(data, pole + 0.1)).toBeLessThan(0);
                expect(data.roots.every(r => r.point.x !== pole)).toBe(true);
            }
            if (data.family === 'logarithmic') {
                expect(data.domain.lowerOpen).toBe(true);
                expect(data.table[0]!.f).toBeNull();
                expect(data.curves.f[0]!.every(p => p.x > data.horizontalShift)).toBe(true);
                expect(data.curves.f[0]![0]!.y).toBeLessThan(-data.extent);
            }
        }
        expect(families.size).toBe(7);
    });

    it('replays its seeded data and rejects unknown profiles', () => {
        setSeed(84);
        const first = generator.generate({profile: 'approximation'});
        setSeed(84);
        expect(generator.generate({profile: 'approximation'})).toEqual(first);
        expect(() => generator.generate({profile: 'invalid'} as never)).toThrow('function equality profile');
    });
});
