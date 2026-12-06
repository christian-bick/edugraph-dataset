import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'comparative-population-inference',
    generalLabels: [Ability.InductiveReasoning],
    compatibility: [requireTargetLabels('compare-populations-from-random-samples',
        [Area.StatisticalPopulation, Area.SimpleRandomSampling, Ability.InductiveReasoning])]
};

export const ComparativePopulationInferenceViewSchema = {} as const;
export type ComparativePopulationInferenceViewConfig = ConfigFromSchema<typeof ComparativePopulationInferenceViewSchema>;
