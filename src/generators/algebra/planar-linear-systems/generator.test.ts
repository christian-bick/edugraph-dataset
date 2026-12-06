import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPlanarLinearSystemProblem} from '../../../types/problem-guards/planar-linear-system.ts';
import type {PlaneLine, PlanePoint} from '../../../types/equations-and-slope.ts';
import {PlanarLinearSystemsGenerator} from './generator.ts';

function isOnLine(point: PlanePoint, line: PlaneLine): boolean {
    const {x, y} = point;
    return line.a * x.numerator * y.denominator + line.b * y.numerator * x.denominator
        === line.c * x.denominator * y.denominator;
}

describe('planar linear systems', () => {
    const generator = new PlanarLinearSystemsGenerator();

    it.each(['correspondence', 'substitution', 'elimination', 'estimate', 'inspection', 'model'] as const)(
        'constructs exact coincident, parallel or crossing line witnesses for %s', profile => {
            const outcomes = new Set();
            const coefficientPairs = new Set<string>();
            let unique = 0;
            for (let seed = 0; seed < 100; seed++) {
                setSeed(seed);
                const {data} = generator.generate({profile});
                expect(isPlanarLinearSystemProblem(data)).toBe(true);
                outcomes.add(data.solution.kind);
                coefficientPairs.add(data.lines.map(({a, b}) => `${a},${b}`).join('/'));
                for (const [i, line] of data.lines.entries()) {
                    for (const point of data.geometry[i]!.endpoints) expect(isOnLine(point, line)).toBe(true);
                    for (const point of data.geometry[i]!.definingPoints) expect(line.a * point.x + line.b * point.y).toBe(line.c);
                }
                if (data.solution.kind === 'one') {
                    unique++;
                    const point = data.solution.point;
                    expect(data.lines.every(line => isOnLine(point, line))).toBe(true);
                    if (profile === 'estimate') expect(point.x.denominator).toBeGreaterThan(1);
                    if (profile === 'elimination') {
                        const [first, second] = data.lines;
                        expect(Math.abs(first.a)).not.toBe(Math.abs(second.a));
                        expect(Math.abs(first.b)).not.toBe(Math.abs(second.b));
                        expect(Math.abs(data.elimination.leftMultiplier)).toBeGreaterThan(1);
                        expect(Math.abs(data.elimination.rightMultiplier)).toBeGreaterThan(1);
                    }
                }
                if (profile === 'model') {
                    expect(data.lines.every(({a, b, c}) => a > 0 && b > 0 && c > 0)).toBe(true);
                }
                if (['substitution', 'elimination', 'model'].includes(profile) && data.solution.kind !== 'one') {
                    const [first, second] = data.lines;
                    expect(first.b).not.toBe(second.b);
                    expect(first.a * second.b).toBe(first.b * second.a);
                }
                const witness = data.substitution?.substituted ?? data.elimination.remainder;
                expect(witness.a === 0 || witness.b === 0).toBe(true);
                if (data.solution.kind === 'one') expect(isOnLine(data.solution.point, witness)).toBe(true);
                if (data.solution.kind === 'none') expect(witness.c).not.toBe(0);
                if (data.solution.kind === 'all-on-line') expect(witness).toMatchObject({a: 0, b: 0, c: 0});
            }
            expect(outcomes).toEqual(new Set(profile === 'estimate' ? ['one'] : ['one', 'none', 'all-on-line']));
            if (['substitution', 'elimination', 'model'].includes(profile)) {
                expect(unique).toBeGreaterThan(45);
                expect(unique).toBeLessThan(80);
                expect(coefficientPairs.size).toBeGreaterThan(20);
            }
        }
    );

    it('rejects unknown profiles', () => {
        expect(() => generator.generate({profile: 'unknown'} as never)).toThrow('planar system profile');
    });
});
