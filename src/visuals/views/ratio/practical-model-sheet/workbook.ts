import {calculateExactBinaryValue} from '../../../../types/problem-guards/exact-numeric-calculation.ts';
import type {PracticalFunctionAssignmentProblem, RatioRational} from '../../../../types/problems.ts';

const operations = {'+': 'addition', '-': 'subtraction', '*': 'multiplication', '/': 'division'} as const;
type Operator = keyof typeof operations;
const highPriority = (operator: Operator): boolean => operator === '*' || operator === '/';
const integer = (value: number): RatioRational => ({numerator: value, denominator: 1});
const rowNames = ['2', '3', '4'] as const;
export type ModelRow = typeof rowNames[number];

const formulaSyntax = /^=([AD][234]|\d+)(?:([+*/-])([AD][234]|\d+))?(?:([+*/-])([AD][234]|\d+))?$/;

/** Evaluate a short spreadsheet expression with cell references and ordinary operator precedence. */
export function calculateModelValue(formula: string, row: ModelRow, input: string,
    data: PracticalFunctionAssignmentProblem): RatioRational | undefined {
    const normalized = formula.toUpperCase().replace(/[\s$]/g, '').replaceAll('−', '-');
    const [, first, firstOperator, second, secondOperator, third] = normalized.match(formulaSyntax) ?? [];
    if (!first || ![first, second, third].includes(`A${row}`) || !/^\d{1,4}$/.test(input.trim())) return undefined;
    const cellValues: Readonly<Record<string, number>> = {
        [`A${row}`]: Number(input), D2: data.coefficient, D3: data.intercept
    };
    const reference = (token: string): RatioRational | undefined => {
        const value = /^\d{1,4}$/.test(token) ? Number(token) : cellValues[token];
        return value === undefined ? undefined : integer(value);
    };
    const evaluate = (operator: Operator, left?: RatioRational, right?: RatioRational): RatioRational | undefined => {
        if (!left || !right) return undefined;
        try {
            return calculateExactBinaryValue(operations[operator], left, right);
        } catch (error) {
            if (error instanceof RangeError) return undefined;
            throw error;
        }
    };
    const left = reference(first);
    if (!firstOperator || !second) return left;
    const op1 = firstOperator as Operator;
    const middle = reference(second);
    if (!secondOperator || !third) return evaluate(op1, left, middle);
    const op2 = secondOperator as Operator;
    const right = reference(third);
    if (highPriority(op2) && !highPriority(op1)) return evaluate(op1, left, evaluate(op2, middle, right));
    return evaluate(op2, evaluate(op1, left, middle), right);
}

export function practicalModelWorkbook(data: PracticalFunctionAssignmentProblem) {
    const {model, coefficient, intercept, inputs} = data;
    const quantities = {
        affine: {
            context: `A rental shop charges a fixed €${intercept} booking fee and €${coefficient} for each hour of equipment use.`,
            input: 'Rental time (h)', output: 'Total rental cost (€)', unit: 'euros',
            parameter: 'Price per hour (€)', question: `What does a ${inputs[2]}-hour rental cost?`
        },
        direct: {
            context: `A workshop packs ${coefficient} notebooks in every box. Every box is filled the same way.`,
            input: 'Boxes', output: 'Notebooks', unit: 'notebooks',
            parameter: 'Notebooks per box', question: `How many notebooks fit into ${inputs[2]} boxes?`
        },
        inverse: {
            context: `A driver travels the same ${coefficient} km route at different constant speeds. Stops are excluded.`,
            input: 'Speed (km/h)', output: 'Travel time (h)', unit: 'hours',
            parameter: 'Route length (km)', question: `How long does the drive take at ${inputs[2]} km/h?`
        }
    }[model];
    const rows = rowNames.map((row, index) => {
        const address = `A${row}`;
        const formula = model === 'inverse' ? `=$D$2/${address}` : `=$D$2*${address}${model === 'affine' ? '+$D$3' : ''}`;
        const input = inputs[index]!;
        return {row, input, formula, result: calculateModelValue(formula, row, String(input), data)!};
    });
    return {...quantities, rows};
}
