import type {Matrix, MatrixEntrywiseProblem} from '../matrix-problems.ts';
import {integerMatrixProduct} from '../matrix-product-arithmetic.ts';
import type {MatrixSpecialElementsProblem} from '../matrix-special-element-problems.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isIntegerMatrix} from './matrix.ts';
import {isRecord} from './values.ts';

type Role = MatrixSpecialElementsProblem['role'];
export const isMatrixSpecialRole = (v: unknown): v is Role =>
    v === 'zero-addition' || v === 'zero-product' || v === 'multiplicative-identity';

const special = (rows: number, cols: number, identity: boolean): Matrix => Array.from({length: rows}, (_, i) =>
    Array.from({length: cols}, (_, j) => identity && i === j ? 1 : 0));
function addition(left: Matrix, right: Matrix): MatrixEntrywiseProblem {
    return {kind: 'matrix-entrywise-pair', operation: 'add', profile: 'matrix', left, right,
        result: left.map((row, i) => row.map((value, j) => value + right[i]![j]!))};
}

/** Free outer dimensions for absorbing zero can differ from either dimension of A. */
export function specialMatrixEvidence(a: Matrix, role: Role, outerRows: number, outerColumns: number): MatrixSpecialElementsProblem {
    const rows = a.length, cols = a[0]!.length;
    if (role === 'zero-addition') {
        const zero = special(rows, cols, false);
        return {role, leftAction: addition(zero, a), rightAction: addition(a, zero)};
    }
    const identity = role === 'multiplicative-identity';
    const left = special(identity ? rows : outerRows, rows, identity);
    const right = special(cols, identity ? cols : outerColumns, identity);
    return {role, leftAction: integerMatrixProduct(left, a), rightAction: integerMatrixProduct(a, right)};
}

const supported = (v: unknown): v is Matrix => isIntegerMatrix(v) && v.length >= 2 && v.length <= 4 && v[0]!.length >= 2 && v[0]!.length <= 4;
export function isMatrixSpecialElements(v: unknown): v is MatrixSpecialElementsProblem {
    if (!isRecord(v) || !isMatrixSpecialRole(v.role) || !isRecord(v.leftAction) || !isRecord(v.rightAction)) return false;
    const {role, leftAction, rightAction} = v, a = rightAction.left;
    if (!supported(a) || !supported(leftAction.left) || !supported(rightAction.right)) return false;
    const expected = specialMatrixEvidence(a, role, leftAction.left.length, rightAction.right[0]!.length);
    return sameStatementEvidence(expected, v);
}
