import type {StandardAlgorithmColumnStep, StandardAlgorithmOperation, StandardAlgorithmProblem} from '../../types/problems.ts';

const placeColumns = [
    1,
    10,
    100,
    1000,
    10000,
    100000
] as const satisfies readonly StandardAlgorithmColumnStep['placeValue'][];

const digitAt = (value: number, placeValue: number): number =>
    Math.floor(value / placeValue) % 10;

const buildAdditionColumns = (
    topValue: number,
    bottomValue: number,
    columnCount: number
): StandardAlgorithmColumnStep[] => {
    let regroupIn: 0 | 1 = 0;

    return placeColumns.slice(0, columnCount).map(placeValue => {
        const topDigit = digitAt(topValue, placeValue);
        const bottomDigit = digitAt(bottomValue, placeValue);
        const workingValue = topDigit + bottomDigit + regroupIn;
        const resultDigit = workingValue % 10;
        const regroupOut = (workingValue >= 10 ? 1 : 0) as 0 | 1;

        const column: StandardAlgorithmColumnStep = {
            placeValue,
            topDigit,
            bottomDigit,
            regroupIn,
            regroupOut,
            workingValue,
            resultDigit
        };
        regroupIn = regroupOut;
        return column;
    });
};

const buildSubtractionColumns = (
    topValue: number,
    bottomValue: number,
    columnCount: number
): StandardAlgorithmColumnStep[] => {
    let regroupIn: 0 | 1 = 0;

    return placeColumns.slice(0, columnCount).map(placeValue => {
        const topDigit = digitAt(topValue, placeValue);
        const bottomDigit = digitAt(bottomValue, placeValue);
        const availableTopDigit = topDigit - regroupIn;
        const regroupOut = (availableTopDigit < bottomDigit ? 1 : 0) as 0 | 1;
        const workingValue = availableTopDigit + 10 * regroupOut;
        const resultDigit = workingValue - bottomDigit;

        const column: StandardAlgorithmColumnStep = {
            placeValue,
            topDigit,
            bottomDigit,
            regroupIn,
            regroupOut,
            workingValue,
            resultDigit
        };
        regroupIn = regroupOut;
        return column;
    });
};

/** Builds the written columns for two nonnegative operands with a positive result in at most six places. */
export const buildStandardAddSubtractProblem = (
    operation: StandardAlgorithmOperation,
    topValue: number,
    bottomValue: number
): StandardAlgorithmProblem => {
    const result = operation === 'addition' ? topValue + bottomValue : topValue - bottomValue;
    const columnCount = String(Math.max(topValue, bottomValue, result)).length;
    const columns = operation === 'addition'
        ? buildAdditionColumns(topValue, bottomValue, columnCount)
        : buildSubtractionColumns(topValue, bottomValue, columnCount);
    return {
        task: 'standard-algorithm',
        operation,
        topValue,
        bottomValue,
        result,
        columns
    };
};
