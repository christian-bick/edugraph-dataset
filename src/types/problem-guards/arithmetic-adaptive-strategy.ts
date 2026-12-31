import type {ArithmeticAdaptiveStrategyKind, ArithmeticAdaptiveStrategyProblem, ArithmeticOperation,
    NumericalExpressionNode} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isPositiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const nextTen = (number: number): number => Math.ceil(number / 10) * 10;

function evaluate(operation: ArithmeticOperation, left: number, right: number): number {
    switch (operation) {
        case 'addition': return left + right;
        case 'subtraction': return left - right;
        case 'multiplication': return left * right;
        case 'division': return left / right;
    }
}

function expression(value: number | NumericalExpressionNode): NumericalExpressionNode {
    return typeof value === 'number' ? {kind: 'number', value} : value;
}

function grouped(node: NumericalExpressionNode): NumericalExpressionNode {
    return {kind: 'group', expression: node, value: node.value};
}

function calculate(operation: ArithmeticOperation, first: number | NumericalExpressionNode,
    second: number | NumericalExpressionNode): NumericalExpressionNode {
    const left = expression(first);
    const right = expression(second);
    return {kind: 'operation', operation, left, right, value: evaluate(operation, left.value, right.value)};
}

const recipes = {
    'complete-ten': ['addition', (left, right) => {
        const gap = nextTen(left) - left;
        return calculate('addition', grouped(calculate('addition', left, gap)), grouped(calculate('subtraction', right, gap)));
    }],
    'add-by-compensation': ['addition', (left, right) => {
        const rounded = nextTen(right);
        return calculate('subtraction', grouped(calculate('addition', left, rounded)), rounded - right);
    }],
    'subtract-by-counting-up': ['subtraction', (left, right) => {
        const anchor = nextTen(right);
        return calculate('addition', grouped(calculate('subtraction', anchor, right)), grouped(calculate('subtraction', left, anchor)));
    }],
    'subtract-by-equal-adjustment': ['subtraction', (left, right) => {
        const gap = nextTen(right) - right;
        return calculate('subtraction', grouped(calculate('addition', left, gap)), grouped(calculate('addition', right, gap)));
    }],
    'multiply-by-distribution': ['multiplication', (left, right) => {
        const tens = left - left % 10;
        return calculate('addition', grouped(calculate('multiplication', tens, right)),
            grouped(calculate('multiplication', left - tens, right)));
    }],
    'multiply-by-doubling-and-halving': ['multiplication', (left, right) =>
        calculate('multiplication', grouped(calculate('multiplication', left, 2)), grouped(calculate('division', right, 2)))],
    'divide-by-splitting': ['division', (left, right) => {
        const tenGroups = right * 10;
        return calculate('addition', grouped(calculate('division', tenGroups, right)),
            grouped(calculate('division', left - tenGroups, right)));
    }],
    'divide-by-scaling': ['division', (left, right) => {
        const factor = right / 2;
        if (factor <= 1) return undefined;
        return calculate('division', grouped(calculate('division', left, factor)), grouped(calculate('division', right, factor)));
    }]
} satisfies Record<ArithmeticAdaptiveStrategyKind, readonly [
    ArithmeticOperation, (left: number, right: number) => NumericalExpressionNode | undefined
]>;

function allPositiveIntegers(node: NumericalExpressionNode): boolean {
    if (!isPositiveInteger(node.value)) return false;
    switch (node.kind) {
        case 'number': return true;
        case 'group': return allPositiveIntegers(node.expression);
        case 'operation': return allPositiveIntegers(node.left) && allPositiveIntegers(node.right);
    }
}

/** Constructs the exact intended mathematical rewrite and rejects zero, negatives and inexact division. */
export function buildArithmeticAdaptiveStrategy(strategy: ArithmeticAdaptiveStrategyKind,
    operands: readonly [number, number]): ArithmeticAdaptiveStrategyProblem | undefined {
    const [left, right] = operands;
    if (!isPositiveInteger(left) || !isPositiveInteger(right)) return undefined;
    const [operation, buildRewrite] = recipes[strategy];
    const result = evaluate(operation, left, right);
    const rewrite = buildRewrite(left, right);
    if (!rewrite || rewrite.value !== result || !allPositiveIntegers(rewrite)) return undefined;
    return {kind: 'arithmetic-adaptive-strategy', operation, operands, result, strategy, rewrite};
}

function matchesRewrite(value: unknown, expected: NumericalExpressionNode): boolean {
    if (!isRecord(value) || value.kind !== expected.kind || value.value !== expected.value) return false;
    switch (expected.kind) {
        case 'number': return true;
        case 'group': return matchesRewrite(value.expression, expected.expression);
        case 'operation':
            return value.operation === expected.operation
                && matchesRewrite(value.left, expected.left) && matchesRewrite(value.right, expected.right);
    }
}

function isStrategy(value: unknown): value is ArithmeticAdaptiveStrategyKind {
    return typeof value === 'string' && Object.hasOwn(recipes, value);
}

export function isArithmeticAdaptiveStrategyProblem(value: unknown): value is ArithmeticAdaptiveStrategyProblem {
    if (!isRecord(value) || value.kind !== 'arithmetic-adaptive-strategy' || !isStrategy(value.strategy)
        || !isDenseArray(value.operands) || value.operands.length !== 2) return false;
    const [left, right] = value.operands;
    if (!isPositiveInteger(left) || !isPositiveInteger(right)) return false;
    const expected = buildArithmeticAdaptiveStrategy(value.strategy, [left, right]);
    return !!expected && value.operation === expected.operation && value.result === expected.result
        && matchesRewrite(value.rewrite, expected.rewrite);
}
