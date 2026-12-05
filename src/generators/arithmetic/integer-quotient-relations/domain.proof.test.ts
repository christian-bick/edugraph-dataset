import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {isIntegerQuotientRelationProblem} from '../../../types/problem-guards/integer-quotient-relations.ts';
import type {SignedRational} from '../../../types/problems.ts';
import {buildQuotientDomain, buildSignRelocation, domainFrames, negativeRoles, relocationFrames} from './domain.ts';

const range = createCanonicalNumericRange(20);
const valueOf = ({numerator, denominator}: SignedRational): number => numerator / denominator;

function exactMatch(dividend: number, divisor: number, value: SignedRational): void {
    expect(divisor).not.toBe(0);
    expect(value.denominator).toBeGreaterThan(0);
    expect(BigInt(dividend) * BigInt(value.denominator)).toBe(BigInt(divisor) * BigInt(value.numerator));
}

it('exhausts the defined, zero-result, and undefined cases in both sign profiles', () => {
    for (const frame of domainFrames) {
        for (const negativeRole of [null, ...negativeRoles]) {
            const data = buildQuotientDomain(frame, negativeRole);
            expect(isIntegerQuotientRelationProblem(data)).toBe(true);
            const defined = [data.integer, data.noninteger, data.zeroDividend];
            const expressions = [...defined, data.zeroDivisor];
            const inputs = expressions.flatMap(({dividend, divisor}) => [dividend, divisor]);
            expect(inputs.every(Number.isSafeInteger)).toBe(true);
            expect(inputs.some(input => input < 0)).toBe(negativeRole !== null);
            expect(inputs).toContain(0);
            expect(hasCanonicalRangeWitness(inputs, range)).toBe(true);
            expect(hasCanonicalRangeWitness([...inputs, ...defined.map(expression => valueOf(expression.value))], range)).toBe(true);
            for (const {dividend, divisor, value} of defined) exactMatch(dividend, divisor, value);
            expect(data.integer.value.denominator).toBe(1);
            expect(data.integer.value.numerator).not.toBe(0);
            expect(data.noninteger.value.denominator).toBeGreaterThan(1);
            expect(data.zeroDividend).toMatchObject({dividend: 0, value: {numerator: 0, denominator: 1}});
            expect(data.zeroDivisor.divisor).toBe(0);
            expect(data.zeroDivisor.dividend).not.toBe(0);
            expect(data.zeroDivisor).not.toHaveProperty('value');
        }
    }
});

it('exhausts the relocation examples with exactly one negative sign or two cancelling signs', () => {
    for (const frame of relocationFrames) {
        const data = buildSignRelocation(frame);
        expect(isIntegerQuotientRelationProblem(data)).toBe(true);
        const {dividend, divisor, positiveQuotient, negativeQuotient} = data;
        expect(dividend).toBeGreaterThan(0);
        expect(divisor).toBeGreaterThan(0);
        expect(hasCanonicalRangeWitness([dividend, divisor, -dividend, -divisor], range)).toBe(true);
        expect(hasCanonicalRangeWitness([dividend, divisor, valueOf(positiveQuotient), valueOf(negativeQuotient)], range)).toBe(true);
        expect(positiveQuotient.numerator).toBeGreaterThan(0);
        expect(negativeQuotient.numerator).toBeLessThan(0);
        expect(negativeQuotient).toEqual({numerator: -positiveQuotient.numerator, denominator: positiveQuotient.denominator});
        exactMatch(dividend, divisor, positiveQuotient);
        exactMatch(-dividend, divisor, negativeQuotient);
        exactMatch(dividend, -divisor, negativeQuotient);
        exactMatch(-dividend, -divisor, positiveQuotient);
    }
});
