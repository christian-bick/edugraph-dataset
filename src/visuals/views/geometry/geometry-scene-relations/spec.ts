import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.SpatialInterpretation, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'geometry-scene-relations',
    generalLabels: claims,
    compatibility: [requireTargetLabels('geometry-scene-relations', [Area.GeometricIdealization, ...claims])]
};
export const GeometrySceneRelationsViewSchema = {} as const;
export type GeometrySceneRelationsViewConfig = ConfigFromSchema<typeof GeometrySceneRelationsViewSchema>;
