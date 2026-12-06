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

function isDistanceContext(value: unknown): boolean {
    return isRecord(value) && (
        (value.kind === 'temperature' && value.reference === 'celsius-zero' && value.unit === 'degrees-celsius')
        || (value.kind === 'elevation' && value.reference === 'sea-level' && value.unit === 'meters')
    );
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
    if (value.relation === 'distance') {
        const {forwardDifference, reverseDifference, distance, context} = value;
        return isCanonicalSignedRational(forwardDifference) && forwardDifference.numerator !== 0
            && isCanonicalSignedRational(reverseDifference) && isCanonicalSignedRational(distance)
            && isSum(start.value, forwardDifference, end.value) && isSum(end.value, reverseDifference, start.value)
            && compareSignedRationals(distance, {...forwardDifference, numerator: Math.abs(forwardDifference.numerator)}) === 0
            && Math.min(start.value.numerator, end.value.numerator) < 0 && isDistanceContext(context);
    }
    if (value.relation !== 'subtract-as-inverse') return false;
    const {subtrahend, inverse} = value;
    return isCanonicalSignedRational(subtrahend) && subtrahend.numerator !== 0 && isCanonicalSignedRational(inverse)
        && inverse.numerator === -subtrahend.numerator && inverse.denominator === subtrahend.denominator
        && isSum(start.value, inverse, end.value);
}
