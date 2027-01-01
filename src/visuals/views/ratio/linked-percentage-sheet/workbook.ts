import {calculateExactBinaryValue} from '../../../../types/problem-guards/exact-numeric-calculation.ts';
import type {MultistepPercentProblem, RatioRational} from '../../../../types/problems.ts';

type Application = Extract<MultistepPercentProblem, {kind: 'simple-interest' | 'linked-percent-adjustments'}>;
type Address = `${'A' | 'B' | 'C' | 'D'}${'2' | '3'}`;
type WorkbookCell = Readonly<{value: RatioRational; percent?: boolean; label: string}> | Readonly<{formula: string}>;
export type PercentageWorkbook = Readonly<Record<Address, WorkbookCell>>;
export const addresses = [['A2', 'B2', 'C2', 'D2'], ['A3', 'B3', 'C3', 'D3']] as const;

const given = (label: string, value: RatioRational, percent = false) => ({label, value, percent});

export function percentageWorkbook(data: Application): {workbook: PercentageWorkbook; context: string; rowNames: [string, string]} {
    if (data.kind === 'simple-interest') {
        return {context: 'Track simple interest in a savings account. Each year uses the original principal.',
            rowNames: ['One year', 'Full term'], workbook: {
                A2: given('Principal', data.annual.base), B2: given('Annual rate', data.annual.factor, true),
                C2: {formula: '=A2*B2'}, D2: {formula: '=A2+C2'},
                A3: {formula: '=A2'}, B3: given('Years in term', {numerator: data.years, denominator: 1}),
                C3: {formula: '=C2*B3'}, D3: {formula: '=A3+C3'}
            }};
    }
    const instructions = {
        'markdown-tax': ['Apply the markdown first. The sales tax uses the reduced price.', 'Markdown', 'Sales tax'],
        'markup-discount': ['Apply the markup first. The discount uses the marked-up price.', 'Markup', 'Discount'],
        'gratuity-fee': ['Add the tip first. The fee uses the subtotal including the tip.', 'Tip', 'Payment fee'],
        'commission-fee': ['Calculate the commission on sales. The fee is deducted from the commission.', 'Commission', 'Processing fee']
    } as const;
    const [context, firstName, secondName] = instructions[data.context];
    const result = (row: '2' | '3', operation: typeof data.first.operation) => operation === 'retain' ? `=C${row}`
        : `=A${row}${operation === 'increase' ? '+' : '-'}C${row}`;
    return {context, rowNames: [firstName, secondName], workbook: {
        A2: given('Starting amount', data.first.rate.base), B2: given('First rate', data.first.rate.factor, true),
        C2: {formula: '=A2*B2'}, D2: {formula: result('2', data.first.operation)},
        A3: {formula: '=D2'}, B3: given('Second rate', data.second.rate.factor, true),
        C3: {formula: '=A3*B3'}, D3: {formula: result('3', data.second.operation)}
    }};
}

const operations = {'*': 'multiplication', '+': 'addition', '-': 'subtraction'} as const;
type Operation = keyof typeof operations;
const formulaSyntax = /^=([A-D][23])(?:([*+-])([A-D][23]))?$/;

/** Evaluate only visible cell references and the three operations used in this sheet. */
export function calculatePercentageCell(address: Address, workbook: PercentageWorkbook,
    formulas: Readonly<Partial<Record<Address, string>>>, visited: ReadonlySet<Address> = new Set()): RatioRational | undefined {
    if (visited.has(address)) return undefined;
    const cell = workbook[address];
    if ('value' in cell) return cell.value;
    const formula = formulas[address]?.trim().toUpperCase().replace(/\s+/g, '').replaceAll('−', '-');
    const [, first, operator, second] = formula?.match(formulaSyntax) ?? [];
    if (!first) return undefined;
    const seen = new Set([...visited, address]);
    const left = calculatePercentageCell(first as Address, workbook, formulas, seen);
    if (!operator) return left;
    const right = calculatePercentageCell(second as Address, workbook, formulas, seen);
    if (!left || !right) return undefined;
    try {
        return calculateExactBinaryValue(operations[operator as Operation], left, right);
    } catch (error) {
        if (error instanceof RangeError) return undefined;
        throw error;
    }
}

export const workedPercentageFormulas = (workbook: PercentageWorkbook): Partial<Record<Address, string>> =>
    Object.fromEntries(addresses.flat().flatMap(address => {
        const cell = workbook[address];
        return 'formula' in cell ? [[address, cell.formula]] : [];
    }));
