import type {AlgebraCovariationProblem} from './problems.ts';

/** A variable whose admissible inputs give different outputs under one exact relationship. */
export interface AlgebraVariableVariationProblem {
    readonly kind: 'algebra-variable-variation';
    readonly model: AlgebraCovariationProblem;
}
