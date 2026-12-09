import type {MatrixEntrywiseProblem} from './matrix-problems.ts';
import type {MatrixProductProblem} from './matrix-product-problems.ts';

/** The special matrix acts on the left in leftAction and on the right in rightAction. */
export type MatrixSpecialElementsProblem =
    | Readonly<{role: 'zero-addition'; leftAction: MatrixEntrywiseProblem; rightAction: MatrixEntrywiseProblem}>
    | Readonly<{role: 'zero-product' | 'multiplicative-identity'; leftAction: MatrixProductProblem; rightAction: MatrixProductProblem}>;
