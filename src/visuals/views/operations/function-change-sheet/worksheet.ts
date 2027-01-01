import type {FunctionIntervalRateProblem} from '../../../../types/function-interval-rate-problems.ts';

export type ChangeRow = '2' | '3' | '4';
export const changeRows: readonly ChangeRow[] = ['2', '3', '4'];
export type ChangeInterval = '3' | '4';

const normalize = (formula: string) => formula.toUpperCase().replace(/\s/g, '').replaceAll('−', '-');

export function rateWorksheet(data: FunctionIntervalRateProblem) {
    const midpoint = (data.firstInput + data.lastInput) / 2;
    const inputs: Readonly<Record<ChangeRow, number>> = {'2': data.firstInput, '3': midpoint, '4': data.lastInput};
    const valueFormula = (row: ChangeRow) => `=${data.factor}*(A${row}-${data.vertexInput})^2+${data.vertexOutput}`;
    const rateFormula = (row: ChangeInterval) => {
        const before = Number(row) - 1;
        return `=(B${row}-B${before})/(A${row}-A${before})`;
    };
    return {inputs, valueFormula, rateFormula};
}

export function readValueFormula(formula: string, inputs: ReturnType<typeof rateWorksheet>['inputs']): number | undefined {
    const [, factor, row, vertex, level] = normalize(formula).match(/^=(?:(\d{1,2})\*)?\(A([234])-(\d{1,2})\)\^2\+(\d{1,3})$/) ?? [];
    if (!row || vertex === undefined || level === undefined) return undefined;
    return Number(factor ?? 1) * (inputs[row as ChangeRow] - Number(vertex)) ** 2 + Number(level);
}

export function readRateFormula(formula: string, inputs: ReturnType<typeof rateWorksheet>['inputs'],
    values: Readonly<Partial<Record<ChangeRow, number>>>): number | undefined {
    const [, last, before, inputLast, inputBefore] = normalize(formula).match(/^=\(B([234])-B([234])\)\/\(A([234])-A([234])\)$/) ?? [];
    if (last !== inputLast || before !== inputBefore || !last || !before || last === before) return undefined;
    const end = last as ChangeRow, start = before as ChangeRow;
    const y2 = values[end], y1 = values[start];
    if (y2 === undefined || y1 === undefined) return undefined;
    return (y2 - y1) / (inputs[end] - inputs[start]);
}
