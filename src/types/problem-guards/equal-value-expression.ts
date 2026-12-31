import type {EqualValueExpressionProblem, NumericalExpressionNode} from '../problems.ts';
import {arithmeticTraceResult} from './arithmetic-error-trace.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

type Literal = Extract<NumericalExpressionNode, {kind: 'number'}>;
type Composite = EqualValueExpressionProblem['terms'][number];
type BinaryTerm = Composite & {left: Literal; right: Literal};

const isPositive = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const isLiteral = (value: unknown): value is Literal => isRecord(value) && value.kind === 'number' && isPositive(value.value);

function isBinaryTerm(value: unknown): value is BinaryTerm {
    return isRecord(value) && value.kind === 'operation' && (value.operation === 'addition' || value.operation === 'subtraction')
        && isLiteral(value.left) && isLiteral(value.right) && isPositive(value.value)
        && value.value === arithmeticTraceResult(value.operation, [value.left.value, value.right.value]);
}

function needsRegrouping(term: BinaryTerm): boolean {
    const leftOnes = term.left.value % 10;
    const rightOnes = term.right.value % 10;
    return term.operation === 'addition' ? leftOnes + rightOnes >= 10 : leftOnes < rightOnes;
}

function addition(left: NumericalExpressionNode, right: NumericalExpressionNode): Composite {
    return {kind: 'operation', operation: 'addition', left, right, value: left.value + right.value};
}

function group(expression: NumericalExpressionNode): NumericalExpressionNode {
    return {kind: 'group', expression, value: expression.value};
}

/** Uses the same outer addend before and after the equal-term replacement. */
export function getEqualValueSubstitution({terms: [original, replacement], addend}: EqualValueExpressionProblem) {
    const outerAddend: Literal = {kind: 'number', value: addend};
    return {
        original: addition(group(original), outerAddend),
        replacement: addition(group(replacement), outerAddend),
        regrouped: addition(replacement.left, group(addition(replacement.right, outerAddend)))
    };
}

export function isEqualValueExpressionProblem(value: unknown): value is EqualValueExpressionProblem {
    if (!isRecord(value) || value.kind !== 'equal-value-expressions' || !isPositive(value.addend) || !isPositive(value.result)
        || !isDenseArray(value.terms) || value.terms.length !== 2) return false;
    const [original, replacement] = value.terms;
    if (!isBinaryTerm(original) || !isBinaryTerm(replacement) || original.value !== replacement.value
        || !needsRegrouping(original) || replacement.operation !== 'addition') return false;

    const tens = replacement.left.value;
    const ones = replacement.right.value;
    return tens % 10 === 0 && ones < 10 && (ones + value.addend) % 10 === 0
        && value.result === original.value + value.addend;
}
