import type {AlgebraVariableUseProblem, AlgebraVariableVariationProblem} from '../problems.ts';
import {isAlgebraCovariationProblem} from './algebra-covariation.ts';
import {isAlgebraVariableMeaningProblem} from './algebra-variable-meaning.ts';
import {isRecord} from './values.ts';

export function isAlgebraVariableVariationProblem(value: unknown): value is AlgebraVariableVariationProblem {
    return isRecord(value) && value.kind === 'algebra-variable-variation' && isAlgebraCovariationProblem(value.model);
}

export function isAlgebraVariableUseProblem(value: unknown): value is AlgebraVariableUseProblem {
    return isRecord(value) && (value.kind === 'algebra-variable-variation'
        ? isAlgebraVariableVariationProblem(value)
        : isAlgebraVariableMeaningProblem(value));
}
