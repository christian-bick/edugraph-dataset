import {isDenseArray, isRecord} from '../../../../types/problem-guards/values.ts';
import type {DecimalMethodComparisonProblem, ExactDecimalValue} from '../../../../types/problems.ts';
import {
    isExactDecimalValue, isValidDecimalStandardAddSubtract, isValidDecimalStandardDivision, isValidDecimalStandardMultiplication
} from '../decimal-standard-helpers.ts';

const sameDecimal = (actual: unknown, expected: ExactDecimalValue): boolean =>
    isExactDecimalValue(actual) && actual.numeral === expected.numeral;

export function isDecimalMethodComparisonProblem(value: unknown): value is DecimalMethodComparisonProblem {
    if (!isRecord(value) || value.kind !== 'decimal-method-comparison' || !isDenseArray(value.methods)
        || value.methods.length !== 2) return false;
    const [valid, alternative] = value.methods;
    if (!isRecord(valid) || !isRecord(alternative)) return false;

    const {work, operation} = value;
    switch (operation) {
        case 'addition':
        case 'subtraction':
            return isValidDecimalStandardAddSubtract(work) && work.operation === operation
                && work.top.scale > 0 && work.top.scale < work.bottom.scale
                && valid.alignment === 'decimal-point'
                && valid.topNumeral === work.alignment.topNumeral && valid.bottomNumeral === work.alignment.bottomNumeral
                && alternative.alignment === 'last-digit'
                && alternative.topNumeral === work.top.numeral && alternative.bottomNumeral === work.bottom.numeral;
        case 'multiplication':
            return isValidDecimalStandardMultiplication(work) && work.multiplicand.scale > 0 && work.multiplier.scale > 0
                && work.unscaledProduct > 0 && valid.decimalPlaces === work.decimalPlacement.totalScale
                && alternative.decimalPlaces === work.multiplier.scale;
        case 'division':
            return isValidDecimalStandardDivision(work) && work.dividend.coefficient > 0 && work.normalization.shiftPlaces > 0
                && work.normalization.dividend.scale > 0
                && valid.divisor === work.normalization.divisor && alternative.divisor === valid.divisor
                && sameDecimal(valid.dividend, work.normalization.dividend) && sameDecimal(alternative.dividend, work.dividend);
        default:
            return false;
    }
}
