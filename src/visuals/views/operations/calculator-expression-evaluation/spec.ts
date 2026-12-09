import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'calculator-expression-evaluation',
    generalLabels: [Scope.NumericalCalculator, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('calculator-expression-evaluation', [Area.NumericApproximation, Scope.NumericalCalculator, Ability.ProcedureExecution])]
};
export const CalculatorExpressionEvaluationViewSchema = {} as const;
export type CalculatorExpressionEvaluationViewConfig = ConfigFromSchema<typeof CalculatorExpressionEvaluationViewSchema>;
