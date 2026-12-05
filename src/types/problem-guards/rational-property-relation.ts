import type {ExactNumericValue, RationalPropertyRelationProblem, RationalPropertyTransformation} from '../problems.ts';
import {isExactNumericCalculation} from './exact-numeric-calculation.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

const reasons: ReadonlySet<unknown> = new Set<RationalPropertyTransformation>([
    'commutative', 'associative', 'distributive', 'add-opposite', 'multiply-reciprocal'
]);

const equal = (first: ExactNumericValue, second: ExactNumericValue): boolean =>
    first.numerator === second.numerator && first.denominator === second.denominator;

function exactSum(first: ExactNumericValue, second: ExactNumericValue, total: ExactNumericValue): boolean {
    const firstDenominator = BigInt(first.denominator);
    const secondDenominator = BigInt(second.denominator);
    return (BigInt(first.numerator) * secondDenominator + BigInt(second.numerator) * firstDenominator) * BigInt(total.denominator)
        === BigInt(total.numerator) * firstDenominator * secondDenominator;
}

function isInverse(value: unknown): boolean {
    if (!isRecord(value) || !isCanonicalSignedRational(value.operand) || !isCanonicalSignedRational(value.value)) return false;
    if (value.operation === 'addition') return exactSum(value.operand, value.value, {numerator: 0, denominator: 1});
    return value.operation === 'multiplication'
        && BigInt(value.operand.numerator) * BigInt(value.value.numerator) === BigInt(value.operand.denominator) * BigInt(value.value.denominator);
}

/** Each full rewrite preserves the exact value, and the optional adjustment uses that same value. */
export function isRationalPropertyRelationProblem(value: unknown): value is RationalPropertyRelationProblem {
    if (!isRecord(value) || value.kind !== 'rational-property-relations' || !isExactNumericCalculation(value.original)
        || !Array.isArray(value.rewrites) || value.rewrites.length === 0) return false;
    const {finalValue} = value.original;
    const validRewrites = Array.from(value.rewrites).every(step => isRecord(step) && reasons.has(step.reason)
        && isExactNumericCalculation(step.calculation) && equal(step.calculation.finalValue, finalValue));
    if (!validRewrites || (value.inverse !== undefined && !isInverse(value.inverse))) return false;
    if (value.continuation === undefined) return true;
    const continuation = value.continuation;
    if (!isRecord(continuation) || !isRecord(continuation.adjustment) || continuation.adjustment.kind !== 'number'
        || !isCanonicalSignedRational(continuation.result)) return false;
    const {adjustment} = continuation;
    const literal = isExactNumericCalculation({expression: adjustment, nodeValues: [{nodeId: adjustment.id, value: adjustment.value}],
        powerFacts: [], reductions: [], finalValue: adjustment.value, precedenceWitness: null});
    return literal && isCanonicalSignedRational(adjustment.value) && exactSum(finalValue, adjustment.value, continuation.result);
}
