import type {DefinedIntegerQuotient, IntegerQuotientRelationProblem} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord, isSafeInteger} from './values.ts';

function isDefined(value: unknown): value is DefinedIntegerQuotient {
    if (!isRecord(value) || !isSafeInteger(value.dividend) || !isSafeInteger(value.divisor) || value.divisor === 0
        || !isCanonicalSignedRational(value.value)) return false;
    return BigInt(value.dividend) * BigInt(value.value.denominator) === BigInt(value.divisor) * BigInt(value.value.numerator);
}

export function isIntegerQuotientRelationProblem(value: unknown): value is IntegerQuotientRelationProblem {
    if (!isRecord(value) || value.kind !== 'integer-quotient-relations') return false;
    if (value.relation === 'quotient-domain') {
        const {integer, noninteger, zeroDividend, zeroDivisor} = value;
        return isDefined(integer) && integer.dividend !== 0 && integer.value.denominator === 1
            && isDefined(noninteger) && noninteger.value.denominator > 1
            && isDefined(zeroDividend) && zeroDividend.dividend === 0
            && isRecord(zeroDivisor) && isSafeInteger(zeroDivisor.dividend) && zeroDivisor.dividend !== 0 && Object.is(zeroDivisor.divisor, 0);
    }
    if (value.relation !== 'relocate-sign') return false;
    const {dividend, divisor, positiveQuotient, negativeQuotient} = value;
    const positive = {dividend, divisor, value: positiveQuotient};
    return isDefined(positive) && positive.dividend > 0 && positive.divisor > 0
        && isCanonicalSignedRational(negativeQuotient) && negativeQuotient.numerator === -positive.value.numerator
        && negativeQuotient.denominator === positive.value.denominator;
}
