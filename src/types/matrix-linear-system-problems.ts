import type {AlgebraicScalar} from './problems.ts';
import type {ExactMatrix, IntegerMatrix, SquareMatrixCase} from './square-matrix-problems.ts';

export type ScalarSystemEquation = Readonly<{
    terms: readonly Readonly<{symbol: string; coefficient: number}>[]; right: AlgebraicScalar;
}>;
export type MatrixSystemRepresentation = Readonly<{
    /** Column order is independent of the order in which terms appear in a displayed equation. */
    variables: readonly string[]; equations: readonly ScalarSystemEquation[];
    coefficients: IntegerMatrix; rightHandSide: ExactMatrix;
}>;
export type InverseSystemCase = Readonly<{
    system: MatrixSystemRepresentation; matrix: Extract<SquareMatrixCase,{kind: 'invertible'}>;
    /** The unique solution is A^-1 b; multiplying it by A recovers the original b. */
    solution: ExactMatrix; checkedRightHandSide: ExactMatrix;
}>;
export type MatrixLinearSystemsProblem = Readonly<{
    /** Representation does not require invertibility or a square coefficient matrix. */
    encoding: MatrixSystemRepresentation; hand: InverseSystemCase; tool: InverseSystemCase;
}>;
