import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'random-sampling-explanation',
    generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('explain-uniform-roster-sampling', [
        Area.StatisticalPopulation, Area.SimpleRandomSampling, Ability.ProcedureUnderstanding
    ])]
};
export const RandomSamplingExplanationViewSchema = {} as const;
export type RandomSamplingExplanationViewConfig = ConfigFromSchema<typeof RandomSamplingExplanationViewSchema>;
