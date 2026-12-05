import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'probability-model-discrepancy',
    generalLabels: [Ability.AbductiveReasoning],
    compatibility: [requireTargetLabels('explain-model-and-observation-discrepancy', [Area.ProbabilityModel, Area.RelativeFrequency, Ability.AbductiveReasoning])]
};

export const ProbabilityModelDiscrepancyViewSchema = {} as const;
export type ProbabilityModelDiscrepancyViewConfig = ConfigFromSchema<typeof ProbabilityModelDiscrepancyViewSchema>;
