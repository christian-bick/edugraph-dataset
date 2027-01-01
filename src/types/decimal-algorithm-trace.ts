import type {
    DecimalStandardAddSubtractColumn, DecimalStandardAddSubtractProblem, DecimalStandardDivisionProblem,
    DecimalStandardMultiplicationProblem, ExactDecimalValue
} from './problems.ts';

export type DecimalAlgorithmTraceProblem = Readonly<{kind: 'decimal-algorithm-trace'}> & Readonly<
    | {operation: 'addition' | 'subtraction'; work: DecimalStandardAddSubtractProblem;
        droppedRegroupAt: number | null; proposedColumns: readonly DecimalStandardAddSubtractColumn[]; proposedNumeral: string}
    | {operation: 'multiplication'; work: DecimalStandardMultiplicationProblem; proposedProduct: ExactDecimalValue}
    | {operation: 'division'; work: DecimalStandardDivisionProblem; proposed: DecimalStandardDivisionProblem}
>;

/** Recompute the suffix using the proposed regroup, while keeping the originating column's written digit. */
export function decimalColumnProposal(work: DecimalStandardAddSubtractProblem, droppedRegroupAt: number | null) {
    let regroupIn: 0 | 1 = 0;
    const columns = work.columns.map(({topDigit, bottomDigit, placeExponent}): DecimalStandardAddSubtractColumn => {
        const addition = work.operation === 'addition';
        const needsRegroup = addition ? topDigit + bottomDigit + regroupIn >= 10 : topDigit - regroupIn < bottomDigit;
        const workingValue = addition ? topDigit + bottomDigit + regroupIn : topDigit - regroupIn + 10 * Number(needsRegroup);
        const regroupOut = needsRegroup && placeExponent !== droppedRegroupAt ? 1 : 0;
        const resultDigit = addition ? workingValue % 10 : workingValue - bottomDigit;
        const column: DecimalStandardAddSubtractColumn = {placeExponent, topDigit, bottomDigit, regroupIn, regroupOut, workingValue, resultDigit};
        regroupIn = regroupOut;
        return column;
    });
    const digits = [...columns].reverse().map(column => column.resultDigit).join('');
    const {scale} = work.alignment;
    const point = digits.length - scale;
    const integer = digits.slice(0, point).replace(/^0+(?=\d)/, '');
    return {columns, numeral: scale === 0 ? integer : `${integer}.${digits.slice(point)}`};
}
