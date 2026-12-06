import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPlanarLinearSystemProblem} from '../../../types/problem-guards/grade-08-systems.ts';
import type {PlaneLine, PlanePoint} from '../../../types/grade-08-equations.ts';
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
            for (let seed = 0; seed < 100; seed++) {
                setSeed(seed);
                const {data} = generator.generate({profile});
                expect(isPlanarLinearSystemProblem(data)).toBe(true);
                outcomes.add(data.solution.kind);
                for (const [i, line] of data.lines.entries()) {
                    for (const point of data.geometry[i]!.endpoints) expect(isOnLine(point, line)).toBe(true);
                    for (const point of data.geometry[i]!.definingPoints) expect(line.a * point.x + line.b * point.y).toBe(line.c);
                }
                if (data.solution.kind === 'one') {
                    const point = data.solution.point;
                    expect(data.lines.every(line => isOnLine(point, line))).toBe(true);
                    if (profile === 'estimate') expect(point.x.denominator).toBeGreaterThan(1);
                }
                const witness = data.substitution?.substituted ?? data.elimination.remainder;
                expect(witness.a === 0 || witness.b === 0).toBe(true);
                if (data.solution.kind === 'one') expect(isOnLine(data.solution.point, witness)).toBe(true);
                if (data.solution.kind === 'none') expect(witness.c).not.toBe(0);
                if (data.solution.kind === 'all-on-line') expect(witness).toMatchObject({a: 0, b: 0, c: 0});
            }
            expect(outcomes).toEqual(new Set(profile === 'estimate' ? ['one'] : ['one', 'none', 'all-on-line']));
        }
    );

    it('rejects unknown profiles', () => {
        expect(() => generator.generate({profile: 'unknown'} as never)).toThrow('planar system profile');
    });
});
