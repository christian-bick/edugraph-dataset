import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'place-value-scaling-explanation',
    generalLabels: [Ability.ProcedureUnderstanding, Ability.TextualArticulation, Scope.ArabicNumerals],
    compatibility: [requireTargetLabels('written-explanation', [Ability.TextualArticulation])]
};

export const PlaceValueScalingExplanationViewSchema = {} as const;
export type PlaceValueScalingExplanationViewConfig = ConfigFromSchema<typeof PlaceValueScalingExplanationViewSchema>;
