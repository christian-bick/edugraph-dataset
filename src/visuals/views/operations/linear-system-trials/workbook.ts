import type {PlaneLine} from '../../../../types/equations-and-slope.ts';

type Address = `${'A' | 'B' | 'C'}${number}`;
type FormulaAddress = `${'B' | 'C'}${number}`;
export type LinearTrialFormulas = Partial<Record<FormulaAddress, string>>;
const firstRow = 2;
const atom = '(\\$?[ABC]\\$?\\d+|\\d+)';
const term = new RegExp(`([+-]?)${atom}(?:\\*${atom})?`, 'g');

function termText(value: number, ref: string, initial: boolean): string {
    if (value === 0) return '';
    const sign = value < 0 ? '-' : initial ? '' : '+';
    const factor = Math.abs(value);
    return sign + (factor === 1 ? '' : `${factor}*`) + ref;
}

export function linearTrialSeedFormulas(first: PlaneLine, second: PlaneLine): LinearTrialFormulas {
    const left = termText(second.a, 'A2', true);
    const right = termText(second.b, 'B2', left.length === 0);
    const xTerm = termText(-first.a, 'A2', first.c === 0);
    return {B2: '=' + (first.c === 0 ? xTerm || '0' : String(first.c) + xTerm), C2: '=' + (left + right || '0')};
}

export function fillLinearTrialSheet(formulas: LinearTrialFormulas, rowCount: number): LinearTrialFormulas {
    const result = {...formulas};
    for (let offset = 1; offset < rowCount; offset++) {
        for (const column of ['B', 'C'] as const) {
            const formula = formulas[`${column}2`];
            if (formula) result[`${column}${firstRow + offset}`] = formula.replace(
                /(\$?[ABC])(\$?)(\d+)/gi, (_, letter: string, anchor: string, row: string) =>
                    `${letter}${anchor}${Number(row) + (anchor ? 0 : offset)}`);
        }
    }
    return result;
}

export function calculateLinearTrialSheet(inputs: readonly string[], formulas: LinearTrialFormulas) {
    const addresses = new Set<Address>();
    const cache = new Map<Address, number | undefined>();
    const visiting = new Set<Address>();
    inputs.forEach((input, index) => {
        const row = firstRow + index;
        const value = Number(input);
        cache.set(`A${row}`, input.trim() && Number.isSafeInteger(value) && Math.abs(value) <= 100 ? value : undefined);
        addresses.add(`B${row}`);
        addresses.add(`C${row}`);
    });

    function operand(token: string): number {
        return /^[\$ABC]/.test(token) ? read(token.replaceAll('$', '') as Address) ?? Number.NaN : Number(token);
    }

    function read(address: Address): number | undefined {
        if (cache.has(address)) return cache.get(address);
        if (!addresses.has(address) || visiting.has(address)) return undefined;
        const formula = formulas[address as FormulaAddress]?.trim().toUpperCase().replace(/\s+/g, '');
        if (!formula?.startsWith('=') || formula.length > 100) return undefined;
        const expression = formula.slice(1).replace(/^\((.*)\)$/, '$1');
        const terms = [...expression.matchAll(term)];
        if (!terms.length || terms.map(match => match[0]).join('') !== expression
            || terms.slice(1).some(match => !match[1])) return undefined;
        visiting.add(address);
        const sum = terms.reduce((total, [, sign, left, right]) =>
            total + (sign === '-' ? -1 : 1) * operand(left!) * (right === undefined ? 1 : operand(right)), 0);
        visiting.delete(address);
        const result = Number.isSafeInteger(sum) ? sum : undefined;
        cache.set(address, result);
        return result;
    }

    return inputs.map((_, index) => {
        const row = firstRow + index;
        return {x: read(`A${row}`), y: read(`B${row}`), left: read(`C${row}`)};
    });
}
