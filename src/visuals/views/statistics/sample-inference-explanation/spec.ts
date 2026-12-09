import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
export const spec: ViewSpec = {
    viewId: 'sample-inference-explanation',
    generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [
        requireTargetLabels('explain-statistic-parameter-inference', [
            Ability.ProcedureUnderstanding,
            Area.SampleStatistic,
            Area.PopulationParameter
        ])
    ]
};
export const SampleInferenceExplanationViewSchema = {} as const;
export type SampleInferenceExplanationViewConfig = ConfigFromSchema<typeof SampleInferenceExplanationViewSchema>;
