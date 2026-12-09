import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'treatment-outcome-comparison',
    generalLabels: [Ability.ProcedureExecution, Ability.ResultInterpretation],
    compatibility: [
        requireTargetLabels('treatment-outcome-comparison', [Ability.ProcedureExecution, Ability.ResultInterpretation])
    ]
};
export const TreatmentOutcomeComparisonViewSchema = {} as const;
export type TreatmentOutcomeComparisonViewConfig = ConfigFromSchema<typeof TreatmentOutcomeComparisonViewSchema>;
