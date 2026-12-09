import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'two-way-table-conditional-estimate', generalLabels: [Scope.TwoWayTable, Ability.ProcedureExecution, Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('two-way-table-conditional-estimate', [Area.ConditionalRelativeFrequency, Area.ConditionalProbability, Scope.TwoWayTable, Ability.ProcedureExecution, Ability.ResultInterpretation])]
};
export const TwoWayTableConditionalEstimateViewSchema = {} as const;
export type TwoWayTableConditionalEstimateViewConfig = ConfigFromSchema<typeof TwoWayTableConditionalEstimateViewSchema>;
