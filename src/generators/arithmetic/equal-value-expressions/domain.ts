import {arithmeticTraceResult} from '../../../types/problem-guards/arithmetic-error-trace.ts';
import type {EqualValueExpressionProblem} from '../../../types/problems.ts';

type Term = EqualValueExpressionProblem['terms'][number];
const tensOptions = [20, 30, 40, 50, 60, 70, 80] as const;
const onesOptions = [1, 2, 3, 4] as const;

export const commonValues = tensOptions.flatMap(tens => onesOptions.map(ones => tens + ones));

function term(operation: 'addition' | 'subtraction', left: number, right: number): Term {
    return {kind: 'operation', operation, left: {kind: 'number', value: left}, right: {kind: 'number', value: right},
        value: arithmeticTraceResult(operation, [left, right])};
}

export function equalValueExpressions(value: number): EqualValueExpressionProblem {
    const ones = value % 10;
    const tens = value - ones;
    const decade = tens / 10;
    const carry = 2 + (decade + ones) % 3;
    const borrowedOnes = decade % ones;
    const original = (decade + ones) % 2 === 0
        ? term('addition', tens - carry, ones + carry)
        : term('subtraction', tens + 10 + borrowedOnes, 10 + borrowedOnes - ones);
    const easier = term('addition', tens, ones);
    const addend = (ones % 2 === 0 ? 10 : 20) - ones;
    return {kind: 'equal-value-expressions', terms: [original, easier], addend, result: value + addend};
}
