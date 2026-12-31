import type {ArithmeticMethod, ArithmeticMethodKind, ArithmeticMethodPairProblem, ArithmeticOperation,
    NumericalExpressionNode} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const operations = {
    addition: (left: number, right: number) => left + right,
    subtraction: (left: number, right: number) => left - right,
    multiplication: (left: number, right: number) => left * right,
    division: (left: number, right: number) => left / right
} satisfies Record<ArithmeticOperation, (left: number, right: number) => number>;

export const arithmeticMethodOperationValue = (operation: ArithmeticOperation, left: number, right: number): number =>
    operations[operation](left, right);

const methodKinds = {
    addition: ['place-value-sums', 'round-and-compensate'],
    subtraction: ['place-value-differences', 'round-and-compensate'],
    multiplication: ['partial-products', 'round-and-compensate'],
    division: ['partial-quotients', 'successive-division']
} as const satisfies Record<ArithmeticOperation, readonly [ArithmeticMethodKind, ArithmeticMethodKind]>;

const isPositiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const isOperation = (value: unknown): value is ArithmeticOperation => typeof value === 'string' && Object.hasOwn(operations, value);

function isExactExpression(node: unknown, depth = 0): node is NumericalExpressionNode {
    if (depth > 8 || !isRecord(node) || !isPositiveInteger(node.value)) return false;
    if (node.kind === 'number') return true;
    if (node.kind === 'group') return isExactExpression(node.expression, depth + 1) && node.expression.value === node.value;
    return node.kind === 'operation' && isOperation(node.operation)
        && isExactExpression(node.left, depth + 1) && isExactExpression(node.right, depth + 1)
        && node.value === arithmeticMethodOperationValue(node.operation, node.left.value, node.right.value);
}

function operationParts(expression: NumericalExpressionNode, operation: ArithmeticOperation) {
    const node = expression.kind === 'group' ? expression.expression : expression;
    if (node.kind === 'operation' && node.operation === operation) return [node.left, node.right] as const;
    return undefined;
}

function operationNumbers(expression: NumericalExpressionNode, operation: ArithmeticOperation) {
    const parts = operationParts(expression, operation);
    if (parts?.[0].kind === 'number' && parts[1].kind === 'number') return [parts[0].value, parts[1].value] as const;
    return undefined;
}

function hasNumbers(expression: NumericalExpressionNode, operation: ArithmeticOperation, left: number, right: number): boolean {
    const parts = operationNumbers(expression, operation);
    return parts?.[0] === left && parts[1] === right;
}

function rewriteNumbers(rewrite: NumericalExpressionNode | undefined, operation: ArithmeticOperation, original: number) {
    return rewrite?.value === original ? operationNumbers(rewrite, operation) : undefined;
}

function matchesPlaceValueMethod(method: ArithmeticMethod, operation: 'addition' | 'subtraction', left: number, right: number): boolean {
    const [rewrittenLeft, rewrittenRight] = method.rewrites;
    const leftParts = rewriteNumbers(rewrittenLeft, 'addition', left);
    const rightParts = rewriteNumbers(rewrittenRight, 'addition', right);
    const calculations = operationParts(method.expression, 'addition');
    if (method.rewrites.length !== 2 || !leftParts || !rightParts || !calculations) return false;

    const [leftTens, leftOnes] = leftParts;
    const [rightTens, rightOnes] = rightParts;
    const leftOnesAreInPlace = operation === 'addition' ? leftOnes < 10 : leftOnes >= 10 && leftOnes < 20;
    return leftTens % 10 === 0 && rightTens % 10 === 0 && leftOnesAreInPlace && rightOnes < 10
        && hasNumbers(calculations[0], operation, leftTens, rightTens)
        && hasNumbers(calculations[1], operation, leftOnes, rightOnes);
}

function matchesPartialMethod(method: ArithmeticMethod, operation: 'multiplication' | 'division', left: number, right: number): boolean {
    const original = operation === 'multiplication' ? right : left;
    const partition = rewriteNumbers(method.rewrites[0], 'addition', original);
    const calculations = operationParts(method.expression, 'addition');
    if (method.rewrites.length !== 1 || !partition || !calculations) return false;
    const [first, second] = partition;
    return operation === 'multiplication'
        ? first % 10 === 0 && second < 10 && hasNumbers(calculations[0], operation, left, first)
            && hasNumbers(calculations[1], operation, left, second)
        : hasNumbers(calculations[0], operation, first, right) && hasNumbers(calculations[1], operation, second, right);
}

function matchesCompensation(method: ArithmeticMethod, operation: Exclude<ArithmeticOperation, 'division'>,
    left: number, right: number): boolean {
    const rewrite = rewriteNumbers(method.rewrites[0], 'subtraction', right);
    const correction = operationParts(method.expression, operation === 'subtraction' ? 'addition' : 'subtraction');
    if (method.rewrites.length !== 1 || !rewrite || correction?.[1].kind !== 'number') return false;
    const [rounded, adjustment] = rewrite;
    const correctBy = operation === 'multiplication' ? left : adjustment;
    return rounded % 10 === 0 && adjustment < 10 && (operation !== 'multiplication' || adjustment === 1)
        && hasNumbers(correction[0], operation, left, rounded) && correction[1].value === correctBy;
}

function matchesSuccessiveDivision(method: ArithmeticMethod, left: number, right: number): boolean {
    const division = operationParts(method.expression, 'division');
    const factors = rewriteNumbers(method.rewrites[0], 'multiplication', right);
    return method.rewrites.length === 1 && !!factors && factors[0] > 1 && factors[1] > 1 && division?.[1].kind === 'number'
        && hasNumbers(division[0], 'division', left, factors[0]) && division[1].value === factors[1];
}

function isMethod(value: unknown, kind: ArithmeticMethodKind, result: number): value is ArithmeticMethod {
    return isRecord(value) && value.kind === kind && isExactExpression(value.expression) && value.expression.value === result
        && isDenseArray(value.rewrites) && value.rewrites.length <= 2 && value.rewrites.every(rewrite => isExactExpression(rewrite));
}

export function isArithmeticMethodPairProblem(value: unknown): value is ArithmeticMethodPairProblem {
    if (!isRecord(value) || value.kind !== 'arithmetic-method-pair' || !isOperation(value.operation)
        || !isDenseArray(value.operands) || value.operands.length !== 2 || !value.operands.every(isPositiveInteger)
        || !isPositiveInteger(value.result) || !isDenseArray(value.methods) || value.methods.length !== 2) return false;

    const {operation, result} = value;
    const [left, right] = value.operands as [number, number];
    const [first, second] = value.methods;
    const [firstKind, secondKind] = methodKinds[operation];
    if (arithmeticMethodOperationValue(operation, left, right) !== result
        || !isMethod(first, firstKind, result) || !isMethod(second, secondKind, result)) return false;

    if (operation === 'addition' || operation === 'subtraction') {
        return matchesPlaceValueMethod(first, operation, left, right) && matchesCompensation(second, operation, left, right);
    }
    return matchesPartialMethod(first, operation, left, right) && (operation === 'multiplication'
        ? matchesCompensation(second, operation, left, right) : matchesSuccessiveDivision(second, left, right));
}
