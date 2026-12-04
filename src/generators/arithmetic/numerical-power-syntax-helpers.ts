import {GeneratorValidationError} from '../../lib/errors.ts';
import type {NumericalPowerExpressionSyntaxProblem} from '../../types/problems.ts';
import {isNumericalPowerExpressionSyntaxProblem} from '../../types/problem-guards/numerical-power-syntax.ts';

export function buildNumericalPowerExpressionSyntaxProblem(
    expression: NumericalPowerExpressionSyntaxProblem['expression']
): NumericalPowerExpressionSyntaxProblem {
    const data = {kind: 'numerical-power-expression-syntax', expression} as const;
    if (!isNumericalPowerExpressionSyntaxProblem(data)) {
        throw new GeneratorValidationError('numerical-power-expression-syntax', 'A literal power needs valid exact notation and a nonnegative exponent; 0^0 is undefined.');
    }
    return data;
}
