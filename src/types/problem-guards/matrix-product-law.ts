import type {MatrixIdentityWork, MatrixProductLawProblem} from '../matrix-law-problems.ts';
import type {Matrix} from '../matrix-problems.ts';
import {integerMatrixProduct} from '../matrix-product-arithmetic.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isIntegerMatrix} from './matrix.ts';
import {isRecord, isSafeInteger} from './values.ts';

const multiply = (a: Matrix, b: Matrix) => integerMatrixProduct(a, b).result;
function add(a: Matrix, b: Matrix): Matrix {
    return a.map((row, i) => row.map((x, j) => {
        const sum = x + b[i]![j]!;
        if (!Number.isSafeInteger(sum)) throw new RangeError('A matrix sum exceeds the safe integer range.');
        return sum;
    }));
}
const square = (v: unknown): v is Matrix => isIntegerMatrix(v) && v.length >= 2 && v.length <= 4 && v[0]!.length === v.length;
const isKind = (k: unknown): k is MatrixIdentityWork['kind'] =>
    k === 'associativity' || k === 'left-distributivity' || k === 'right-distributivity';

export function matrixLawEvidence(a: Matrix, b: Matrix, c: Matrix, kind: MatrixIdentityWork['kind']): MatrixProductLawProblem {
    if (!square(a) || !square(b) || !square(c) || a.length !== b.length || a.length !== c.length) throw new RangeError('Use same-size square matrices.');
    const ab = multiply(a, b), ba = multiply(b, a);
    const row = ab.findIndex((r, i) => r.some((v, j) => v !== ba[i]![j]));
    if (row === -1) throw new RangeError('This pair cannot refute commutativity.');
    const column = ab[row]!.findIndex((v, j) => v !== ba[row]![j]);
    let identity: MatrixIdentityWork;
    if (kind === 'associativity') {
        const bc = multiply(b, c);
        identity = {kind, bc, regroupedLeft: multiply(ab, c), regroupedRight: multiply(a, bc)};
    } else {
        const left = kind === 'left-distributivity';
        const innerSum = left ? add(b, c) : add(a, b);
        const firstTerm = left ? ab : multiply(a, c), secondTerm = left ? multiply(a, c) : multiply(b, c);
        identity = {kind, innerSum, firstTerm, secondTerm, factoredResult: left ? multiply(a, innerSum) : multiply(innerSum, c),
            expandedResult: add(firstTerm, secondTerm)};
    }
    return {kind: 'matrix-product-laws', a, b, c, ab, ba, mismatch: {row, column}, identity};
}

export function isMatrixProductLawProblem(v: unknown): v is MatrixProductLawProblem {
    if (!isRecord(v) || v.kind !== 'matrix-product-laws' || !square(v.a) || !square(v.b) || !square(v.c)
        || !isRecord(v.identity) || !isKind(v.identity.kind) || !isRecord(v.mismatch) || !isSafeInteger(v.mismatch.row)
        || !isSafeInteger(v.mismatch.column)) return false;
    try {
        const expected = matrixLawEvidence(v.a, v.b, v.c, v.identity.kind);
        const {row, column} = v.mismatch;
        return sameStatementEvidence(expected.ab, v.ab) && sameStatementEvidence(expected.ba, v.ba)
            && row >= 0 && row < v.a.length && column >= 0 && column < v.a.length && expected.ab[row]![column] !== expected.ba[row]![column]
            && sameStatementEvidence(expected.identity, v.identity);
    } catch (e) {
        if (e instanceof RangeError) return false;
        throw e;
    }
}
