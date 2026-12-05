import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'probability-frequency-prediction',
    generalLabels: [Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('predict-frequency-from-assigned-probability', [Area.ProbabilityModel, Area.RelativeFrequency, Ability.ResultInterpretation])]
};

export const ProbabilityFrequencyPredictionViewSchema = {} as const;
export type ProbabilityFrequencyPredictionViewConfig = ConfigFromSchema<typeof ProbabilityFrequencyPredictionViewSchema>;
