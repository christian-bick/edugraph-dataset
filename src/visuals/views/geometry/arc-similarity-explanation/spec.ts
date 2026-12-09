import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'arc-similarity-explanation', generalLabels: [Ability.DeductiveReasoning, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('arc-similarity-explanation', [Area.ArcSectorProportionality, Area.Dilation, Ability.DeductiveReasoning, Ability.TextualArticulation])]
};
export const ArcSimilarityExplanationViewSchema = {} as const;
export type ArcSimilarityExplanationViewConfig = ConfigFromSchema<typeof ArcSimilarityExplanationViewSchema>;
