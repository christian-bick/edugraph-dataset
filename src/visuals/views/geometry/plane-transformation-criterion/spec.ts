import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const participatingAreas = [Area.CongruenceRelation, Area.SimilarityRelation] as const;

export const spec: ViewSpec = {
    viewId: 'plane-transformation-criterion',
    generalLabels: [Ability.SpatialInterpretation, Ability.TextualArticulation],
    compatibility: [
        requireTargetLabels('criterion-plane-motion-task', [Ability.SpatialInterpretation]),
        {
            id: 'criterion-plane-motion-relation',
            dependencies: participatingAreas.map(label => ({scope: 'generator' as const, label})),
            predicate: context => participatingAreas.some(label => context.exact('generator', label))
        }
    ]
};
export const PlaneTransformationCriterionViewSchema = {} as const;
export type PlaneTransformationCriterionViewConfig = ConfigFromSchema<typeof PlaneTransformationCriterionViewSchema>;
