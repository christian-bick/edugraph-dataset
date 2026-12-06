import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sample-population-inference',
    generalLabels: [Ability.InductiveReasoning],
    compatibility: [requireTargetLabels('infer-unknown-population-characteristic', [
        Area.ParameterEstimation, Area.SimpleRandomSampling, Ability.InductiveReasoning
    ])]
};
export const SamplePopulationInferenceViewSchema = {} as const;
export type SamplePopulationInferenceViewConfig = ConfigFromSchema<typeof SamplePopulationInferenceViewSchema>;
