import type {ReactNode} from 'react';
import {isEqualValueExpressionProblem} from '../../../types/problem-guards/equal-value-expression.ts';
import type {EqualValueExpressionProblem, NumericalExpressionNode} from '../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {formatNumericalExpression} from './operations-numerical-expression-helpers.ts';

export function validateEqualValueExpressions(viewId: string, data: unknown): EqualValueExpressionProblem {
    validateProblemData(viewId, data, ['kind', 'terms', 'addend', 'result']);
    if (!isEqualValueExpressionProblem(data)) {
        throw new ViewValidationError(viewId, 'Expected two distinct composite terms with equal value and an exact substitution.');
    }
    return data;
}

export const equalValueExpressionText = (node: NumericalExpressionNode): string => formatNumericalExpression(node, 0);

export function EqualValueExercise({children}: {children: ReactNode}) {
    return <main className="w-[720px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">{children}</main>;
}
