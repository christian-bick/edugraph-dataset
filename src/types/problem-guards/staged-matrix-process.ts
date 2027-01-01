import {integerMatrixProduct} from '../matrix-product-arithmetic.ts';
import type {IntegerMatrix} from '../square-matrix-problems.ts';
import type {MatrixProcessComposition, MatrixProcessReversal, StagedMatrixProcessProblem} from '../staged-matrix-process.ts';
import {isIntegerMatrix} from './matrix.ts';
import {sameExactMatrix, squareMatrixCase} from './square-matrix.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isSmallPositiveMatrix = (value: unknown, rows: number, columns: number): value is IntegerMatrix =>
    isIntegerMatrix(value) && value.length === rows && value[0]!.length === columns &&
        value.every(row => row.every(n => n >= 1 && n <= 9));
const equalIntegerMatrix = (value: unknown, expected: IntegerMatrix) =>
    isIntegerMatrix(value) && value.length === expected.length && value[0]!.length === expected[0]!.length &&
        expected.every((row, i) => row.every((n, j) => value[i]![j] === n));

export function composeMatrixProcess(context: MatrixProcessComposition['context'], components: IntegerMatrix,
    materials: IntegerMatrix, focus: MatrixProcessComposition['focus']): MatrixProcessComposition {
    return {kind: 'matrix-process-composition', context, requirements: integerMatrixProduct(components, materials), focus};
}

export function reverseMatrixProcess(context: MatrixProcessReversal['context'], forward: IntegerMatrix,
    input: IntegerMatrix): MatrixProcessReversal {
    const matrix = squareMatrixCase(forward);
    if (matrix.kind !== 'invertible') throw new RangeError('The forward rule must be invertible.');
    return {kind: 'matrix-process-reversal', context, forward, input,
        output: integerMatrixProduct(forward, input).result, determinant: matrix.determinant, inverse: matrix.inverse};
}

export function isStagedMatrixProcessProblem(value: unknown): value is StagedMatrixProcessProblem {
    if (!isRecord(value)) return false;
    if (value.kind === 'matrix-process-composition') {
        if ((value.context !== 'classroom-kits' && value.context !== 'display-stands') ||
            !isRecord(value.requirements) || !isDenseArray(value.focus) || value.focus.length !== 2) return false;
        const [i, j] = value.focus;
        const {left, right, terms, result} = value.requirements;
        if (!isSafeInteger(i) || i < 0 || i > 1 || !isSafeInteger(j) || j < 0 || j > 2 ||
            !isSmallPositiveMatrix(left, 2, 3) || !isSmallPositiveMatrix(right, 3, 3)) return false;
        const product = integerMatrixProduct(left, right);
        return isDenseArray(terms) && terms.length === 2 &&
            product.terms.every((row, k) => equalIntegerMatrix(terms[k], row)) && equalIntegerMatrix(result, product.result);
    }
    if (value.kind !== 'matrix-process-reversal' || (value.context !== 'printing' && value.context !== 'seed-packing') ||
        !isSmallPositiveMatrix(value.forward, 2, 2) || !isSmallPositiveMatrix(value.input, 2, 1)) return false;
    const [[a, b], [c, d]] = value.forward as readonly [readonly [number, number], readonly [number, number]];
    if (a * d === b * c) return false;
    const expected = reverseMatrixProcess(value.context, value.forward, value.input);
    return value.determinant === expected.determinant && sameExactMatrix(value.inverse, expected.inverse) &&
        equalIntegerMatrix(value.output, expected.output);
}
