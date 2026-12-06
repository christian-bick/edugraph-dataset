import type {DefinedIntegerQuotient, IntegerQuotientRelationProblem} from '../../../types/problems.ts';
import {makeSignedRational, negateSignedRational} from '../../number/signed-rational-helpers.ts';

type DomainFrame = readonly [integerDividend: number, integerDivisor: number, nonintegerDividend: number,
    nonintegerDivisor: number, zeroDividendDivisor: number, zeroDivisorDividend: number];
type PositiveInputs = readonly [dividend: number, divisor: number];

export const domainFrames = [[12, 3, 7, 4, 5, 11], [14, 7, 5, 3, 4, 17],
    [18, 6, 9, 4, 3, 13], [16, 4, 11, 6, 3, 19]] as const satisfies readonly DomainFrame[];
export const relocationFrames = [[14, 4], [13, 4], [15, 2], [18, 4], [13, 3]] as const satisfies readonly PositiveInputs[];
export const negativeRoles = ['integer-dividend', 'integer-divisor'] as const;

function exactQuotient(dividend: number, divisor: number): DefinedIntegerQuotient {
    return {dividend, divisor, value: makeSignedRational(divisor < 0 ? -dividend : dividend, Math.abs(divisor))};
}

export function buildQuotientDomain(
    [integerDividend, integerDivisor, nonintegerDividend, nonintegerDivisor, zeroDividendDivisor, zeroDivisorDividend]: DomainFrame,
    negativeRole: typeof negativeRoles[number] | null
): Extract<IntegerQuotientRelationProblem, {relation: 'quotient-domain'}> {
    const firstDividendSign = negativeRole === 'integer-dividend' ? -1 : 1;
    const firstDivisorSign = negativeRole === 'integer-divisor' ? -1 : 1;
    return {
        kind: 'integer-quotient-relations', relation: 'quotient-domain',
        integer: exactQuotient(firstDividendSign * integerDividend, firstDivisorSign * integerDivisor),
        noninteger: exactQuotient(firstDivisorSign * nonintegerDividend, firstDividendSign * nonintegerDivisor),
        zeroDividend: exactQuotient(0, firstDividendSign * zeroDividendDivisor),
        zeroDivisor: {dividend: firstDivisorSign * zeroDivisorDividend, divisor: 0}
    };
}

export function buildSignRelocation([dividend, divisor]: PositiveInputs): Extract<IntegerQuotientRelationProblem, {relation: 'relocate-sign'}> {
    const positiveQuotient = makeSignedRational(dividend, divisor);
    return {kind: 'integer-quotient-relations', relation: 'relocate-sign', dividend, divisor, positiveQuotient,
        negativeQuotient: negateSignedRational(positiveQuotient)};
}
