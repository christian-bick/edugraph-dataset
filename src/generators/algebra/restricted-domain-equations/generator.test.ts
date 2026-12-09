import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {RestrictedEquation} from '../../../types/restricted-domain-equation-problems.ts';
import {isRestrictedDomainEquation} from '../../../types/problem-guards/restricted-domain-equation.ts';
import {RestrictedDomainEquationsGenerator} from './generator.ts';

const generator = new RestrictedDomainEquationsGenerator();
const profiles = ['rational', 'radical', 'square', 'denominator-example', 'squaring-example', 'upstream-trip'] as const;
const evaluate = (poly: readonly number[], input: number) => poly.reduceRight((sum, coeff) => sum * input + coeff, 0);

function assertEquation(e: RestrictedEquation) {
    // Check an integer interval covering every drawn root and both sides of each domain boundary.
    for (let x = -110; x <= 110; x++) {
        expect(evaluate(e.transformed, x) === 0).toBe(e.rootsWithMultiplicity.includes(x));
        if (e.kind === 'rational') {
            const den = x - e.pole;
            const accepted = den !== 0 && evaluate(e.leftNumerator, x) * (e.sharedDenominator ? den : 1) === evaluate(e.rightNumerator, x) * den;
            expect(e.solutions.includes(x)).toBe(accepted);
        } else {
            const radicand = evaluate(e.radicand, x);
            const bound = e.domain;
            const inside = bound.kind === 'all-real' || (bound.kind === 'at-least' && x * bound.denominator >= bound.numerator)
                || (bound.kind === 'at-most' && x * bound.denominator <= bound.numerator);
            expect(inside).toBe(e.index === 3 || radicand >= 0);
            const isolated = evaluate(e.originalRight, x) - e.shift;
            expect(e.solutions.includes(x)).toBe(inside && (e.index === 3 || isolated >= 0) && isolated ** e.index === radicand);
        }
    }
}

it.each(profiles)('preserves exact transformed and original solution sets for %s', relation => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation});
        expect(isRestrictedDomainEquation(data)).toBe(true);
        setSeed(seed);
        expect(generator.generate({relation}).data).toEqual(data);
        const {solve, construction, upstreamTrip} = data;
        if (seed < 15) {
            assertEquation(solve);
            assertEquation(construction.equation);
        }
        cases.add(solve.kind === 'rational' ? String(solve.sharedDenominator) : String(solve.index));
        cases.add(solve.domain.kind);
        cases.add(String(solve.solutions.length) + ' solutions');
        expect(construction.equation.kind).toBe(solve.kind);
        expect(evaluate(construction.equation.transformed, construction.extraneousInput)).toBe(0);
        expect(construction.equation.solutions.includes(construction.extraneousInput)).toBe(false);
        if (construction.equation.kind === 'radical') {
            expect(construction.equation.index).toBe(2);
            expect(evaluate(construction.equation.isolatedRight, construction.extraneousInput)).toBeLessThan(0);
        } else expect(construction.extraneousInput).toBe(construction.equation.pole);
        expect(upstreamTrip.equation.solutions).toEqual([upstreamTrip.stillWaterKmh]);
        expect(upstreamTrip.stillWaterKmh).toBeGreaterThan(upstreamTrip.currentKmh);
        expect(upstreamTrip.distanceKm / (upstreamTrip.stillWaterKmh - upstreamTrip.currentKmh)).toBe(upstreamTrip.hours);
        if (relation === 'upstream-trip') expect(solve).toEqual(upstreamTrip.equation);
    }
    if (relation === 'rational') for (const v of ['true', 'false', '0 solutions', '1 solutions']) expect(cases.has(v)).toBe(true);
    if (relation === 'radical') for (const v of ['3', '4', 'all-real', 'at-least', 'at-most', '0 solutions']) expect(cases.has(v)).toBe(true);
    if (relation === 'square') for (const v of ['2', 'at-most', 'at-least', '0 solutions', '1 solutions', '2 solutions']) expect(cases.has(v)).toBe(true);
});

it.each([{}, null, {relation: 'unsupported'}])('rejects invalid relations', config => {
    expect(() => generator.generate(config as never)).toThrow('restricted-domain-equations');
});
