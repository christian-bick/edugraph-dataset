import type {LinkedPercentAdjustment, MultistepPercentProblem, MultistepPercentRelation, RatioRational} from '../problems.ts';
import {addAffineScalars, compareAffineScalars, equalAffineScalars, multiplyAffineScalars, subtractAffineScalars} from './algebra-affine.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord, isSafeInteger} from './values.ts';

const hundred = {numerator: 100, denominator: 1};
const isPositiveRational = (value: unknown): value is RatioRational =>
    isCanonicalSignedRational(value) && value.numerator > 0;

const linkedOperations = {
    'markdown-tax': ['decrease', 'increase'],
    'markup-discount': ['increase', 'decrease'],
    'gratuity-fee': ['increase', 'increase'],
    'commission-fee': ['retain', 'decrease']
} as const;

function isLinkedContext(value: unknown): value is keyof typeof linkedOperations {
    return typeof value === 'string' && Object.hasOwn(linkedOperations, value);
}

function isRateRelation(value: unknown): value is MultistepPercentRelation {
    return isRecord(value) && isPositiveRational(value.base) && isPositiveRational(value.factor)
        && isPositiveRational(value.percent) && isPositiveRational(value.amount)
        && equalAffineScalars(multiplyAffineScalars(value.base, value.factor), value.amount)
        && equalAffineScalars(multiplyAffineScalars(value.factor, hundred), value.percent);
}

function isAdjustment(value: unknown, operation: LinkedPercentAdjustment['operation']): value is LinkedPercentAdjustment {
    if (!isRecord(value) || value.operation !== operation || !isRateRelation(value.rate) || !isPositiveRational(value.result)) {
        return false;
    }
    const {base, amount} = value.rate;
    const result = operation === 'increase' ? addAffineScalars(base, amount)
        : operation === 'decrease' ? subtractAffineScalars(base, amount) : amount;
    return equalAffineScalars(value.result, result);
}

/** Verify the exact positive quantities, reference amounts and linked calculations. */
export function isMultistepPercentProblem(data: unknown): data is MultistepPercentProblem {
    if (!isRecord(data)) return false;
    try {
        if (data.kind === 'linked-percent-adjustments') {
            if (!isLinkedContext(data.context)) return false;
            const [firstOperation, secondOperation] = linkedOperations[data.context];
            return isAdjustment(data.first, firstOperation) && isAdjustment(data.second, secondOperation)
                && equalAffineScalars(data.first.result, data.second.rate.base);
        }
        if (data.kind === 'simple-interest') {
            return isRateRelation(data.annual) && isSafeInteger(data.years) && data.years >= 2
                && isPositiveRational(data.totalInterest) && isPositiveRational(data.finalBalance)
                && equalAffineScalars(multiplyAffineScalars(data.annual.amount, {numerator: data.years, denominator: 1}), data.totalInterest)
                && equalAffineScalars(addAffineScalars(data.annual.base, data.totalInterest), data.finalBalance);
        }
        if ((data.kind !== 'percent-change' && data.kind !== 'percent-error') || (data.unit !== 'dollars' && data.unit !== 'meters')
            || (data.comparison !== 'above' && data.comparison !== 'below')
            || !isRateRelation(data.rate) || !isPositiveRational(data.observed)) return false;

        const {base, amount} = data.rate;
        const above = data.comparison === 'above';
        const [larger, smaller] = above ? [data.observed, base] : [base, data.observed];
        return compareAffineScalars(larger, smaller) > 0
            && equalAffineScalars(subtractAffineScalars(larger, smaller), amount);
    } catch {
        // An intermediate with no safe canonical rational representation cannot agree with the claimed evidence.
        return false;
    }
}
