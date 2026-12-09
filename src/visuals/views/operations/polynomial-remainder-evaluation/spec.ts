import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'polynomial-remainder-evaluation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('polynomial-remainder-evaluation', [Area.PolynomialRemainderTheorem, Area.NumericSubstitution])]
};
export const PolynomialRemainderEvaluationViewSchema = {} as const;
export type PolynomialRemainderEvaluationViewConfig = ConfigFromSchema<typeof PolynomialRemainderEvaluationViewSchema>;
