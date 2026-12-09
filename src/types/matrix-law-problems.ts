import type {Matrix} from './matrix-problems.ts';

export type MatrixIdentityWork =
    | Readonly<{kind: 'associativity'; bc: Matrix; regroupedLeft: Matrix; regroupedRight: Matrix}>
    | Readonly<{kind: 'left-distributivity' | 'right-distributivity'; innerSum: Matrix; firstTerm: Matrix;
        secondTerm: Matrix; factoredResult: Matrix; expandedResult: Matrix}>;
export type MatrixProductLawProblem = Readonly<{
    kind: 'matrix-product-laws';
    a: Matrix;
    b: Matrix;
    c: Matrix;
    ab: Matrix;
    ba: Matrix;
    mismatch: Readonly<{row: number; column: number}>;
    identity: MatrixIdentityWork;
}>;
