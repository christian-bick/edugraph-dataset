import type {AlgebraicScalar} from './problems.ts';

export type IntegerMatrix = readonly (readonly number[])[];
export type ExactMatrix = readonly (readonly AlgebraicScalar[])[];
export type SquareMatrixCase = Readonly<{
    entries: IntegerMatrix; determinant: number;
}> & (
    | Readonly<{kind: 'invertible'; adjugate: IntegerMatrix; inverse: ExactMatrix;
        leftIdentity: ExactMatrix; rightIdentity: ExactMatrix}>
    | Readonly<{kind: 'singular'; nullVector: readonly number[]; image: readonly number[]}>
);

/** Every draw contains exact square matrices over the rationals. A tool request selects
 * the larger-order calculation without changing the learner's mathematical action. */
export type SquareMatrixInvertibilityProblem = Readonly<{twoByTwo: SquareMatrixCase; higherOrder: SquareMatrixCase}>;
