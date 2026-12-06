import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sample-population-explanation',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('interpret-sample-and-population', [
        Area.StatisticalSample, Area.StatisticalPopulation, Ability.Interpretation
    ])]
};
export const SamplePopulationExplanationViewSchema = {} as const;
export type SamplePopulationExplanationViewConfig = ConfigFromSchema<typeof SamplePopulationExplanationViewSchema>;
