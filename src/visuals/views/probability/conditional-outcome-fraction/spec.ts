import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'conditional-outcome-fraction',
    generalLabels: [Ability.ProcedureExecution, Ability.ResultInterpretation],
    compatibility: [
        requireTargetLabels('conditional-outcome-fraction', [Area.ClassicalProbability, Area.ConditionalProbability, Ability.ProcedureExecution, Ability.ResultInterpretation])
    ]
};
export const ConditionalOutcomeFractionViewSchema = {} as const;
export type ConditionalOutcomeFractionViewConfig = ConfigFromSchema<typeof ConditionalOutcomeFractionViewSchema>;
