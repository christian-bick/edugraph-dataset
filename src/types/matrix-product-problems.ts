import type {Matrix} from './matrix-problems.ts';

/** A conformable product retains the ordered factors and the row–column witnesses. */
export type MatrixProductProblem = Readonly<{
    left: Matrix;
    right: Matrix;
    result: Matrix;
    /** One scalar product for every paired entry in every output cell. */
    terms: readonly (readonly (readonly number[])[])[];
}>;
