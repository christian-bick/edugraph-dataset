import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'plane-similarity-decision',
    generalLabels: [Ability.ConceptClassification, Ability.SpatialInterpretation],
    compatibility: [requireTargetLabels('decide-plane-similarity', [
        Area.SimilarityRelation, Ability.ConceptClassification, Ability.SpatialInterpretation
    ])]
};
export const PlaneSimilarityDecisionViewSchema = {} as const;
export type PlaneSimilarityDecisionViewConfig = ConfigFromSchema<typeof PlaneSimilarityDecisionViewSchema>;
