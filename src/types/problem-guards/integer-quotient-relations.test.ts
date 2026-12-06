import {describe, expect, it} from 'vitest';
import type {IntegerQuotientRelationProblem} from '../problems.ts';
import {isIntegerQuotientRelationProblem} from './integer-quotient-relations.ts';

const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const domain = {
    kind: 'integer-quotient-relations', relation: 'quotient-domain',
    integer: {dividend: 12, divisor: -3, value: q(-4)},
    noninteger: {dividend: -7, divisor: 4, value: q(-7, 4)},
    zeroDividend: {dividend: 0, divisor: 5, value: q(0)},
    zeroDivisor: {dividend: 11, divisor: 0}
} as const satisfies IntegerQuotientRelationProblem;
const relocation = {
    kind: 'integer-quotient-relations', relation: 'relocate-sign', dividend: 14, divisor: 4,
    positiveQuotient: q(7, 2), negativeQuotient: q(-7, 2)
} as const satisfies IntegerQuotientRelationProblem;

describe('integer quotient guard', () => {
    it('checks exact defined values and both kinds of zero case', () => {
        expect(isIntegerQuotientRelationProblem(domain)).toBe(true);
        expect(isIntegerQuotientRelationProblem({...domain, noninteger: domain.integer})).toBe(false);
        expect(isIntegerQuotientRelationProblem({...domain, zeroDividend: {...domain.zeroDividend, divisor: 0}})).toBe(false);
        expect(isIntegerQuotientRelationProblem({...domain, zeroDivisor: {...domain.zeroDivisor, dividend: 0}})).toBe(false);
    });

    it('checks both signs of the same quotient with positive integer givens', () => {
        expect(isIntegerQuotientRelationProblem(relocation)).toBe(true);
        expect(isIntegerQuotientRelationProblem({...relocation, negativeQuotient: q(-7, 3)})).toBe(false);
        expect(isIntegerQuotientRelationProblem({...relocation, divisor: -4})).toBe(false);
        expect(isIntegerQuotientRelationProblem({...relocation, divisor: 0})).toBe(false);
    });
});
