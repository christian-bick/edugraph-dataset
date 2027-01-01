import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {FunctionPairFamily} from '../../../types/function-intersection-problems.ts';
import {exactIntersectionTrials, isExactLinearIntersection} from '../../../types/problem-guards/equation-method.ts';
import {isFunctionIntersectionProblem} from '../../../types/problem-guards/function-intersection.ts';
import {exactQuadraticTrials, isExactQuadraticIntersection, quadraticIntersectionSides,
    evaluatePolynomialSide} from '../../../types/problem-guards/quadratic-function-intersections.ts';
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

it.each(['exact-trials', 'exact-graph'] as const)('certifies the whole- and half-step work in the %s profile', profile => {
    const examples = new Set<string>();
    for (let seed = 0; seed < 140; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        expect(isExactLinearIntersection(data)).toBe(true);
        const {coarse, refinement} = exactIntersectionTrials(data);
        const lower = Math.floor(refinement.x);
        expect(coarse.map(row => row.x)).toEqual([lower - 1, lower, lower + 1]);
        expect(coarse[1]!.f!).toBeLessThan(coarse[1]!.g);
        expect(coarse[2]!.f!).toBeGreaterThan(coarse[2]!.g);
        expect(refinement.f).toEqual(refinement.g);
        expect(refinement.x).toEqual(data.roots[0]!.point.x);
        expect(refinement.g).toEqual(data.roots[0]!.point.y);
        examples.add(JSON.stringify(data));
    }
    expect(examples.size).toBeGreaterThan(60);
});

it('rejects inaccurate trial, graph and root data from the exact profile', () => {
    const {data} = generator.generate({profile: 'exact-trials'});
    expect(isExactLinearIntersection({...data, table: [{x: 0, f: 0, g: 0}]})).toBe(false);
    expect(isExactLinearIntersection({...data, curves: {...data.curves, g: data.curves.f}})).toBe(false);
    expect(isExactLinearIntersection({...data, roots: data.roots.map(root => ({...root, point: {...root.point, y: 1 + root.point.y}}))})).toBe(false);
    const original = generator.generate({profile: 'approximation'}).data;
    expect(isExactLinearIntersection(original)).toBe(false);
});


it.each(['exact-quadratic-trials', 'exact-quadratic-graph'] as const)('certifies exact trials, crossings and tangencies for %s', profile => {
    const families = new Set<string>(), plots = new Set<string>();
    for (let seed = 0; seed < 144; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        if (!isExactQuadraticIntersection(data)) throw new Error('Expected exact quadratic intersection data');
        const sides = quadraticIntersectionSides(data);
        expect(data.roots).toHaveLength(data.family === 'touching-quadratic' ? 1 : 2);
        for (const [index, {point, manner}] of data.roots.entries()) {
            expect(Math.abs(point.x % 1)).toBe(0.5);
            expect(evaluatePolynomialSide(sides[0], point.x)).toBe(evaluatePolynomialSide(sides[1], point.x));
            const bracket = exactQuadraticTrials(data)[index]!;
            expect(bracket.refinement.x).toBe(point.x);
            expect(bracket.refinement.f).toBe(bracket.refinement.g);
            const [low, high] = bracket.coarse.slice(-2);
            const product = (low!.f! - low!.g) * (high!.f! - high!.g);
            expect(manner === 'touching' ? product > 0 : product < 0).toBe(true);
        }
        families.add(data.family);
        plots.add(JSON.stringify(data.roots));
    }
    expect(families).toEqual(new Set(['quadratic', 'touching-quadratic']));
    expect(plots.size).toBeGreaterThan(16);
});

it('rejects broken quadrant-root evidence and a wrong quadratic curve', () => {
    const {data} = generator.generate({profile: 'exact-quadratic-graph'});
    expect(isExactQuadraticIntersection({...data, roots: data.roots.map(root => ({...root, point: {x: root.point.x, y: 1 + root.point.y}}))})).toBe(false);
    expect(isExactQuadraticIntersection({...data, curves: {...data.curves, g: data.curves.f}})).toBe(false);
    expect(isExactQuadraticIntersection(generator.generate({profile: 'exact-trials'}).data)).toBe(false);
});
