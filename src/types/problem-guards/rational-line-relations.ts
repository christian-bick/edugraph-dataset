import type {RationalLineRelationProblem, SignedRational} from '../problems.ts';
import {isSignedRationalAxis, isSignedRationalLocation} from './signed-rational-axis.ts';
import {compareSignedRationals, isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

function isSum(first: SignedRational, second: SignedRational, sum: SignedRational): boolean {
    const firstDenominator = BigInt(first.denominator);
    const secondDenominator = BigInt(second.denominator);
    return (BigInt(first.numerator) * secondDenominator + BigInt(second.numerator) * firstDenominator) * BigInt(sum.denominator)
        === BigInt(sum.numerator) * firstDenominator * secondDenominator;
}

export function isRationalLineRelationProblem(value: unknown): value is RationalLineRelationProblem {
    if (!isRecord(value) || value.kind !== 'rational-line-relations' || !isSignedRationalAxis(value.axis)
        || !isSignedRationalLocation(value.start, value.axis) || !isSignedRationalLocation(value.end, value.axis)) return false;
    const {start, end} = value;
    if (value.relation === 'directed-sum') {
        const {displacement, magnitude} = value;
        return isCanonicalSignedRational(displacement) && displacement.numerator !== 0
            && isCanonicalSignedRational(magnitude)
            && compareSignedRationals(magnitude, {...displacement, numerator: Math.abs(displacement.numerator)}) === 0
            && isSum(start.value, displacement, end.value)
            && Math.min(start.value.numerator, displacement.numerator, end.value.numerator) < 0;
    }
    if (value.relation !== 'subtract-as-inverse') return false;
    const {subtrahend, inverse} = value;
    return isCanonicalSignedRational(subtrahend) && subtrahend.numerator !== 0 && isCanonicalSignedRational(inverse)
        && inverse.numerator === -subtrahend.numerator && inverse.denominator === subtrahend.denominator
        && isSum(start.value, inverse, end.value);
}
