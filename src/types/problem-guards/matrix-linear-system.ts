import type {InverseSystemCase, MatrixLinearSystemsProblem, MatrixSystemRepresentation} from '../matrix-linear-system-problems.ts';
import type {ExactMatrix, IntegerMatrix, SquareMatrixCase} from '../square-matrix-problems.ts';
import {affineScalar} from './algebra-affine.ts';
import {isIntegerMatrix} from './matrix.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isSquareMatrixInvertibility, multiplyExactMatrices} from './square-matrix.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export function integerMatrixAsExact(entries: IntegerMatrix): ExactMatrix {
    return entries.map(row => row.map(x => affineScalar(BigInt(x), 1n)));
}

export function representLinearSystem(variables: readonly string[], coefficients: IntegerMatrix, rightHandSide: ExactMatrix,
    termOrder: readonly number[]): MatrixSystemRepresentation {
    const equations = coefficients.map((row, i) => ({
        terms: termOrder.filter(j => row[j] !== 0).map(j => ({symbol: variables[j]!, coefficient: row[j]!})),
        right: rightHandSide[i]![0]!
    }));
    return {variables, coefficients, rightHandSide, equations};
}

export function inverseLinearSystem(matrix: Extract<SquareMatrixCase,{kind:'invertible'}>, variables: readonly string[],
    witness: ExactMatrix, termOrder: readonly number[]): InverseSystemCase {
    const a = integerMatrixAsExact(matrix.entries);
    const b = multiplyExactMatrices(a, witness);
    const solution = multiplyExactMatrices(matrix.inverse, b);
    return {system: representLinearSystem(variables, matrix.entries, b, termOrder), matrix,
        solution, checkedRightHandSide: multiplyExactMatrices(a, solution)};
}

const column = (values: unknown, length: number): values is ExactMatrix => isDenseArray(values) && values.length === length
    && values.every(row => isDenseArray(row) && row.length === 1 && isCanonicalSignedRational(row[0]));
const equalColumn = (values: unknown, expected: ExactMatrix) => column(values, expected.length)
    && expected.every((row, i) => row[0]!.numerator === values[i]![0]!.numerator && row[0]!.denominator === values[i]![0]!.denominator);

function isRepresentation(v: unknown): v is MatrixSystemRepresentation {
    if (!isRecord(v) || !isIntegerMatrix(v.coefficients) || !isDenseArray(v.variables) || !isDenseArray(v.equations)) return false;
    const {variables, coefficients, rightHandSide, equations} = v;
    if (variables.length < 2 || variables.length > 4 || !variables.every(s => typeof s === 'string' && /^[a-z]$/.test(s))
        || new Set(variables).size !== variables.length || coefficients[0]!.length !== variables.length || coefficients.length < 2
        || coefficients.length > 4 || equations.length !== coefficients.length || !column(rightHandSide, equations.length)) return false;
    return equations.every((eq, i) => {
        const row = coefficients[i]!;
        if (!isRecord(eq) || !isDenseArray(eq.terms) || !eq.terms.length || !isCanonicalSignedRational(eq.right)
            || eq.right.numerator !== rightHandSide[i]![0]!.numerator || eq.right.denominator !== rightHandSide[i]![0]!.denominator
            || eq.terms.length !== row.filter(x => x !== 0).length) return false;
        const seen = new Set<string>();
        return eq.terms.every(term => {
            if (!isRecord(term) || typeof term.symbol !== 'string' || seen.has(term.symbol) || !isSafeInteger(term.coefficient)
                || term.coefficient === 0 || row[variables.indexOf(term.symbol)] !== term.coefficient) return false;
            seen.add(term.symbol);
            return true;
        });
    });
}

function isSolved(v: Record<string,unknown>, matrix: SquareMatrixCase) {
    if (matrix.kind !== 'invertible' || !isRepresentation(v.system)) return false;
    const a = v.system.coefficients, b = v.system.rightHandSide;
    if (a.length !== matrix.entries.length || a[0]!.length !== a.length
        || !a.every((row,i) => row.every((x,j) => x === matrix.entries[i]![j]))) return false;
    const x = multiplyExactMatrices(matrix.inverse, b), check = multiplyExactMatrices(integerMatrixAsExact(a), x);
    return equalColumn(v.solution, x) && equalColumn(v.checkedRightHandSide, check) && equalColumn(b, check);
}

export function isMatrixLinearSystems(v: unknown): v is MatrixLinearSystemsProblem {
    if (!isRecord(v) || !isRepresentation(v.encoding) || !isRecord(v.hand) || !isRecord(v.tool)) return false;
    const cases = {twoByTwo: v.hand.matrix, higherOrder: v.tool.matrix};
    try { return isSquareMatrixInvertibility(cases) && isSolved(v.hand, cases.twoByTwo) && isSolved(v.tool, cases.higherOrder); }
    catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
