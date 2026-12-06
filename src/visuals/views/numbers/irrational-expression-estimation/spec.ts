import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'irrational-expression-estimation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('irrational-expression-estimation', [Area.NumericApproximation, Area.ArithmeticExpression, Scope.IrrationalNumbers, Ability.ProcedureExecution])]
};

export const IrrationalExpressionEstimationViewSchema = {} as const;
export type IrrationalExpressionEstimationViewConfig = ConfigFromSchema<typeof IrrationalExpressionEstimationViewSchema>;
