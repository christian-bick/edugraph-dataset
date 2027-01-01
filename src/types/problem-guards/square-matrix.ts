import type {ExactMatrix, IntegerMatrix, SquareMatrixCase, SquareMatrixInvertibilityProblem} from '../square-matrix-problems.ts';
import {addAffineScalars, affineScalar, multiplyAffineScalars} from './algebra-affine.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const q = (n: number) => affineScalar(BigInt(n), 1n);
const safe = (n: bigint): number => {
    const result = Number(n);
    if (!isSafeInteger(result)) throw new RangeError('Matrix evidence exceeds the safe integer range.');
    return result;
};
const minor = (a: IntegerMatrix, i: number, j: number) =>
    a.filter((_, row) => row !== i).map(row => row.filter((_, col) => col !== j));

/** Cofactors are bounded in number for these matrices (orders 2, 3 and 4). */
function determinant(a: IntegerMatrix): bigint {
    if (a.length === 1) return BigInt(a[0]![0]!);
    return a[0]!.reduce((sum, entry, j) => sum + (j % 2 ? -1n : 1n) * BigInt(entry) * determinant(minor(a, 0, j)), 0n);
}
function isIntegerSquare(value: unknown): value is IntegerMatrix {
    return isDenseArray(value) && value.length >= 2 && value.length <= 4
        && value.every(row => isDenseArray(row) && row.length === value.length && row.every(isSafeInteger));
}
const isExactMatrix = (value: unknown): value is ExactMatrix => isDenseArray(value) && value.length > 0
    && isDenseArray(value[0]) && value[0].length > 0
    && value.every(row => isDenseArray(row) && row.length === (value[0] as unknown[]).length && row.every(isCanonicalSignedRational));

/** Ordered multiplication supports a column on the right, including future inverse-system work. */
export function multiplyExactMatrices(a: ExactMatrix, b: ExactMatrix): ExactMatrix {
    if (!isExactMatrix(a) || !isExactMatrix(b) || a[0]!.length !== b.length) throw new RangeError('Expected conformable exact matrices.');
    return a.map(row => b[0]!.map((_, j) => row.reduce((sum, entry, k) =>
        addAffineScalars(sum, multiplyAffineScalars(entry, b[k]![j]!)), q(0))));
}

export function squareMatrixCase(entries: IntegerMatrix, nullVector?: readonly number[]): SquareMatrixCase {
    if (!isIntegerSquare(entries)) throw new RangeError('Expected a square integer matrix of order 2, 3 or 4.');
    const det = determinant(entries);
    if (det === 0n) {
        if (!isDenseArray(nullVector) || nullVector.length !== entries.length || !nullVector.every(isSafeInteger) || !nullVector.some(v => v !== 0)) {
            throw new RangeError('A singular matrix needs a nonzero null vector.');
        }
        const image = entries.map(row => safe(row.reduce((sum, a, i) => sum + BigInt(a) * BigInt(nullVector[i]!), 0n)));
        if (image.some(v => v !== 0)) throw new RangeError('The vector must be sent to zero.');
        return {kind: 'singular', entries, determinant: 0, nullVector, image};
    }
    // Transpose the cofactor matrix to obtain the adjugate.
    const adjugate = entries.map((row, i) => row.map((_, j) => safe(((i+j) % 2 ? -1n : 1n) * determinant(minor(entries, j, i)))));
    const inverse = adjugate.map(row => row.map(v => affineScalar(BigInt(v), det)));
    const a = entries.map(row => row.map(q));
    return {kind: 'invertible', entries, determinant: safe(det), adjugate, inverse,
        leftIdentity: multiplyExactMatrices(a, inverse), rightIdentity: multiplyExactMatrices(inverse, a)};
}

const sameIntegers = (value: unknown, row: readonly number[]) => isDenseArray(value)
    && value.length === row.length && row.every((v, i) => Object.is(value[i], v));
const sameMatrix = (value: unknown, expected: ExactMatrix) => isExactMatrix(value) && value.length === expected.length
    && expected.every((row, i) => value[i]!.length === row.length && row.every((v, j) =>
        value[i]![j]!.numerator === v.numerator && value[i]![j]!.denominator === v.denominator));

export {sameMatrix as sameExactMatrix};

function isCase(v: unknown, small: boolean): v is SquareMatrixCase {
    if (!isRecord(v) || !isIntegerSquare(v.entries) || (v.entries.length === 2) !== small) return false;
    const kernel = v.kind === 'singular' && isDenseArray(v.nullVector) && v.nullVector.every(isSafeInteger) ? v.nullVector : undefined;
    const expected = squareMatrixCase(v.entries, kernel);
    if (v.kind !== expected.kind || v.determinant !== expected.determinant) return false;
    if (expected.kind === 'singular') return sameIntegers(v.image, expected.image);
    return isIntegerSquare(v.adjugate) && v.adjugate.length === expected.adjugate.length
        && expected.adjugate.every((row, i) => sameIntegers((v.adjugate as IntegerMatrix)[i], row))
        && sameMatrix(v.inverse, expected.inverse) && sameMatrix(v.leftIdentity, expected.leftIdentity) && sameMatrix(v.rightIdentity, expected.rightIdentity);
}

export function isSquareMatrixInvertibility(value: unknown): value is SquareMatrixInvertibilityProblem {
    try { return isRecord(value) && isCase(value.twoByTwo, true) && isCase(value.higherOrder, false); }
    catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
