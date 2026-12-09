import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'conditional-probability-ratio-explanation',
    generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [
        requireTargetLabels('conditional-probability-ratio-explanation', [Area.ConditionalProbability, Ability.ProcedureUnderstanding])
    ]
};
export const ConditionalProbabilityRatioExplanationViewSchema = {} as const;
export type ConditionalProbabilityRatioExplanationViewConfig = ConfigFromSchema<typeof ConditionalProbabilityRatioExplanationViewSchema>;
