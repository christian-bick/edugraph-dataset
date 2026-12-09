import type {PolynomialCoefficients, PolynomialOperationProblem} from '../polynomial-operation-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

type Operation = PolynomialOperationProblem['operation'];

/** Accumulate exactly, even when products of large coefficients cancel. */
function exactCoefficients(left: PolynomialCoefficients, right: PolynomialCoefficients, operation: Operation): bigint[] {
    const length = operation === 'product' ? left.length + right.length - 1 : Math.max(left.length, right.length);
    const result = Array.from({length}, () => 0n);
    if (operation === 'product') {
        left.forEach((a, i) => right.forEach((b, j) => { result[i + j] = result[i + j]! + BigInt(a) * BigInt(b); }));
    } else {
        for (let k = 0; k < length; k++) {
            const a = BigInt(left[k] ?? 0);
            const b = BigInt(right[k] ?? 0);
            result[k] = operation === 'sum' ? a + b : a - b;
        }
    }
    while (result.length > 1 && result.at(-1) === 0n) result.pop();
    return result;
}

/** Degree is the array index; a zero polynomial has one zero coefficient. */
export function combinePolynomials(left: PolynomialCoefficients, right: PolynomialCoefficients, operation: Operation): PolynomialCoefficients {
    const result = exactCoefficients(left, right, operation).map(Number);
    if (!result.every(isSafeInteger)) throw new RangeError('Polynomial coefficients exceed the safe integer range.');
    return result as [number, ...number[]];
}

export function isPolynomial(value: unknown): value is PolynomialCoefficients {
    return isDenseArray(value) && value.length > 0 && value.every(isSafeInteger)
        && (value.length === 1 || value.at(-1) !== 0);
}

export function isPolynomialOperation(data: unknown): data is PolynomialOperationProblem {
    if (!isRecord(data) || (data.symbol !== 'x' && data.symbol !== 't' && data.symbol !== 'u') || !isPolynomial(data.left)
        || !isPolynomial(data.right) || !isPolynomial(data.result) || !isDenseArray(data.integerExamples)
        || data.integerExamples.length !== 2 || !isRecord(data.integerResults)) return false;
    const [a, b] = data.integerExamples;
    const {operation, integerResults} = data;
    if (!isSafeInteger(a) || !isSafeInteger(b)
        || operation !== 'sum' && operation !== 'difference' && operation !== 'product'
        || !isSafeInteger(integerResults.sum) || integerResults.sum !== a + b
        || !isSafeInteger(integerResults.difference) || integerResults.difference !== a - b
        || !isSafeInteger(integerResults.product) || integerResults.product !== a * b) return false;
    const expected = exactCoefficients(data.left, data.right, operation);
    return expected.length === data.result.length && data.result.every((value, i) => BigInt(value) === expected[i]);
}
