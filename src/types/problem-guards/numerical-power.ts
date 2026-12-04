import type {NumericalPowerExpressionProblem} from '../problems.ts';
import {isExactNumericCalculation} from './exact-numeric-calculation.ts';

export function isNumericalPowerExpressionProblem(value: unknown): value is NumericalPowerExpressionProblem {
    try {
        // Complete generic power facts already imply a nonempty exact reduction trace.
        return typeof value === 'object' && value !== null && 'kind' in value && value.kind === 'numerical-power-expression'
            && isExactNumericCalculation(value) && value.powerFacts.length > 0;
    } catch {
        return false;
    }
}
