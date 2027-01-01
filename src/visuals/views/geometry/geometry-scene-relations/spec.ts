import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.SpatialInterpretation, Ability.TextualArticulation];
const relations = [Area.ParallelismRelation, Area.PerpendicularityRelation, Area.IntersectionRelation];
export const spec: ViewSpec = {
    viewId: 'geometry-scene-relations',
    generalLabels: claims,
    compatibility: [requireTargetLabels('geometry-scene-relations', [Area.GeometricIdealization, ...claims]), {
        id: 'scene-line-relation',
        dependencies: relations.map(label => ({scope: 'generator', label})),
        predicate: context => relations.some(label => context.exact('generator', label))
    }]
};
export const GeometrySceneRelationsViewSchema = {} as const;
export type GeometrySceneRelationsViewConfig = ConfigFromSchema<typeof GeometrySceneRelationsViewSchema>;
