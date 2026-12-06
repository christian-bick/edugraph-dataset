import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const participatingAreas = [Area.CongruenceRelation, Area.SimilarityRelation] as const;

export const spec: ViewSpec = {
    viewId: 'plane-transformation-sequence',
    generalLabels: [Ability.SpatialGeneration, Ability.TextualArticulation],
    compatibility: [
        requireTargetLabels('sequence-plane-motion-task', [Ability.SpatialGeneration]),
        {
            id: 'sequence-plane-motion-relation',
            dependencies: participatingAreas.map(label => ({scope: 'generator' as const, label})),
            predicate: context => participatingAreas.some(label => context.exact('generator', label))
        }
    ]
};
export const PlaneTransformationSequenceViewSchema = {} as const;
export type PlaneTransformationSequenceViewConfig = ConfigFromSchema<typeof PlaneTransformationSequenceViewSchema>;
