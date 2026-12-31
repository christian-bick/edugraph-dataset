import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'place-value-representation-explanation',
    generalLabels: [Ability.ConceptDerivation, Ability.TextualArticulation, Scope.ArabicNumerals],
    compatibility: [requireTargetLabels('written-explanation', [Ability.TextualArticulation])]
};

export const PlaceValueRepresentationExplanationViewSchema = {} as const;
export type PlaceValueRepresentationExplanationViewConfig = ConfigFromSchema<typeof PlaceValueRepresentationExplanationViewSchema>;
