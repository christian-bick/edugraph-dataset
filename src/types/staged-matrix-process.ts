import type {MatrixProductProblem} from './matrix-product-problems.ts';
import type {ExactMatrix, IntegerMatrix} from './square-matrix-problems.ts';

export type MatrixProcessComposition = Readonly<{
    kind: 'matrix-process-composition';
    context: 'classroom-kits' | 'display-stands';
    requirements: MatrixProductProblem;
    focus: readonly [item: number, material: number];
}>;

export type MatrixProcessReversal = Readonly<{
    kind: 'matrix-process-reversal';
    context: 'printing' | 'seed-packing';
    forward: IntegerMatrix;
    input: IntegerMatrix;
    output: IntegerMatrix;
    determinant: number;
    inverse: ExactMatrix;
}>;

/** The matrices use a row-oriented requirements chain or a column-oriented input/output map. */
export type StagedMatrixProcessProblem = MatrixProcessComposition | MatrixProcessReversal;
