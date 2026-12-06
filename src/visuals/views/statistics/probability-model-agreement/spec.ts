import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'probability-model-agreement',
    generalLabels: [Ability.HypothesisValidation],
    compatibility: [requireTargetLabels('compare-model-with-independent-frequencies', [Area.ProbabilityModel, Area.RelativeFrequency, Ability.HypothesisValidation])]
};

export const ProbabilityModelAgreementViewSchema = {} as const;
export type ProbabilityModelAgreementViewConfig = ConfigFromSchema<typeof ProbabilityModelAgreementViewSchema>;
