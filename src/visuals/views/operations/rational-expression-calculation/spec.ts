import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-expression-calculation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('rational-expression-calculation', [Area.RationalExpressionDependence, Area.Denominator])]
};
export const RationalExpressionCalculationViewSchema = {} as const;
export type RationalExpressionCalculationViewConfig = ConfigFromSchema<typeof RationalExpressionCalculationViewSchema>;
