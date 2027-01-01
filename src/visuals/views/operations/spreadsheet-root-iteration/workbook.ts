type Column = 'A' | 'B' | 'C' | 'D';
export type RootSheetAddress = `${Column}${number}`;
export type RootSheetFormulas = Partial<Record<RootSheetAddress, string>>;
const columns = ['A', 'B', 'C', 'D'] as const;
export const seedRow = 4;
export const formulaRow = 5;

export function rootSheetRows(updates: number) {
    return Array.from({length: updates + 1}, (_, index) => {
        const row = seedRow + index;
        const addresses = index === updates ? columns.slice(0, 2) : columns;
        return {row, cells: addresses.map(column => `${column}${row}` as RootSheetAddress)};
    });
}

export function fillRootSheetDown(formulas: RootSheetFormulas, updates: number): RootSheetFormulas {
    const source = columns.map(column => formulas[`${column}${formulaRow}`]);
    const result = {...formulas};
    for (const {row, cells} of rootSheetRows(updates).slice(2)) {
        for (const [index, cell] of cells.entries()) {
            const formula = source[index];
            if (formula) result[cell] = formula.replace(/(\$?[A-D])(\$?)(\d+)/gi, (_, column: string, anchor: string, reference: string) =>
                `${column}${anchor}${Number(reference) + (anchor ? 0 : row - formulaRow)}`);
        }
    }
    return result;
}

export function workedRootSheetFormulas(updates: number): RootSheetFormulas {
    return fillRootSheetDown({
        A4: '=0', B4: '=$B$2', C4: '=(A4+B4)/2', D4: '=C4*C4',
        A5: '=IF(D4<$B$1,C4,A4)', B5: '=IF(D4<$B$1,B4,C4)', C5: '=(A5+B5)/2', D5: '=C5*C5'
    }, updates);
}

const atom = '(\\$?[A-D]\\$?\\d+|[-+]?(?:\\d+(?:\\.\\d+)?|\\.\\d+))';
const single = new RegExp(`^${atom}$`);
const binary = new RegExp(`^${atom}([+*/-])${atom}$`);
const groupThenDivide = new RegExp(`^\\(${atom}([+-])${atom}\\)/${atom}$`);
const average = new RegExp(`^AVERAGE\\(${atom},${atom}\\)$`);
const square = new RegExp(`^${atom}\\^2$`);
const conditional = new RegExp(`^IF\\(${atom}(<=|>=|<>|<|>|=)${atom},${atom},${atom}\\)$`);
const operators = {
    '+': (first: number, second: number) => first + second,
    '-': (first: number, second: number) => first - second,
    '*': (first: number, second: number) => first * second,
    '/': (first: number, second: number) => first / second
} as const;
const comparisons = {
    '<': (first: number, second: number) => first < second,
    '>': (first: number, second: number) => first > second,
    '<=': (first: number, second: number) => first <= second,
    '>=': (first: number, second: number) => first >= second,
    '=': (first: number, second: number) => first === second,
    '<>': (first: number, second: number) => first !== second
} as const;

/** Recalculate visible cells and follow their references while rejecting cycles and unsupported formulas. */
export function evaluateRootSheet(formulas: RootSheetFormulas, radicand: number, upper: number, updates: number) {
    const cells = rootSheetRows(updates).flatMap(({cells}) => cells);
    const validAddresses = new Set(cells);
    const results = new Map<RootSheetAddress, number | undefined>([['B1', radicand], ['B2', upper]]);
    const inProgress = new Set<RootSheetAddress>();

    function operand(token: string): number {
        if (!/^[\$A-D]/.test(token)) return Number(token);
        return read(token.replaceAll('$', '') as RootSheetAddress) ?? Number.NaN;
    }

    function evaluate(formula: string): number {
        const input = formula.toUpperCase().replace(/\s+/g, '').slice(1);
        const lone = input.match(single);
        if (lone) return operand(lone[1]!);
        const calculation = input.match(binary);
        if (calculation) return operators[calculation[2] as keyof typeof operators](operand(calculation[1]!), operand(calculation[3]!));
        const grouped = input.match(groupThenDivide);
        if (grouped) return operators[grouped[2] as '+' | '-'](operand(grouped[1]!), operand(grouped[3]!)) / operand(grouped[4]!);
        const mean = input.match(average);
        if (mean) return (operand(mean[1]!) + operand(mean[2]!)) / 2;
        const power = input.match(square);
        if (power) return operand(power[1]!) ** 2;
        const test = input.match(conditional);
        if (!test) return Number.NaN;
        const left = operand(test[1]!), right = operand(test[3]!);
        if (!Number.isFinite(left) || !Number.isFinite(right)) return Number.NaN;
        const takeFirst = comparisons[test[2] as keyof typeof comparisons](left, right);
        return operand(test[takeFirst ? 4 : 5]!);
    }

    function read(address: RootSheetAddress): number | undefined {
        if (results.has(address)) return results.get(address);
        if (!validAddresses.has(address) || inProgress.has(address)) return undefined;
        const formula = formulas[address]?.trim();
        if (!formula?.startsWith('=') || formula.length > 120) return undefined;
        inProgress.add(address);
        const number = evaluate(formula);
        inProgress.delete(address);
        const result = Number.isFinite(number) ? number : undefined;
        results.set(address, result);
        return result;
    }

    return Object.fromEntries(cells.map(address => [address, read(address)])) as Partial<Record<RootSheetAddress, number>>;
}
