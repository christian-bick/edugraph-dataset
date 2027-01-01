import {decimalColumnProposal} from '../../../../types/decimal-algorithm-trace.ts';
import {isDenseArray, isRecord} from '../../../../types/problem-guards/values.ts';
import type {DecimalAlgorithmTraceProblem, DecimalStandardAddSubtractColumn} from '../../../../types/problems.ts';
import {
    isExactDecimalValue, isValidDecimalStandardAddSubtract, isValidDecimalStandardDivision, isValidDecimalStandardMultiplication
} from '../decimal-standard-helpers.ts';

const columnKeys: readonly (keyof DecimalStandardAddSubtractColumn)[] = [
    'placeExponent', 'topDigit', 'bottomDigit', 'regroupIn', 'regroupOut', 'workingValue', 'resultDigit'
];

export function isDecimalAlgorithmTraceProblem(value: unknown): value is DecimalAlgorithmTraceProblem {
    if (!isRecord(value) || value.kind !== 'decimal-algorithm-trace') return false;
    const {operation, work} = value;
    if (operation === 'addition' || operation === 'subtraction') {
        const {droppedRegroupAt, proposedColumns, proposedNumeral} = value;
        if (!isValidDecimalStandardAddSubtract(work) || work.operation !== operation || !isDenseArray(proposedColumns)
            || (droppedRegroupAt !== null && (typeof droppedRegroupAt !== 'number'
                || !work.columns.some(column => column.placeExponent === droppedRegroupAt && column.regroupOut === 1)))) return false;
        const expected = decimalColumnProposal(work, droppedRegroupAt);
        return proposedNumeral === expected.numeral && proposedColumns.length === expected.columns.length
            && expected.columns.every((column, index) => {
                const proposed = proposedColumns[index];
                return isRecord(proposed) && columnKeys.every(key => proposed[key] === column[key]);
            });
    }
    if (operation === 'multiplication') {
        const {proposedProduct} = value;
        return isValidDecimalStandardMultiplication(work) && isExactDecimalValue(proposedProduct)
            && proposedProduct.coefficient === work.unscaledProduct
            && (proposedProduct.scale === work.product.scale || proposedProduct.scale === work.multiplier.scale);
    }
    if (operation === 'division') {
        const {proposed} = value;
        return isValidDecimalStandardDivision(work) && isValidDecimalStandardDivision(proposed)
            && proposed.dividend.numeral === work.dividend.numeral && proposed.normalization.divisor === work.normalization.divisor
            && (proposed.divisor.numeral === work.divisor.numeral || proposed.divisor.numeral === String(work.normalization.divisor));
    }
    return false;
}
