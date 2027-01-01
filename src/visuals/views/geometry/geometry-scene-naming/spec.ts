import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Area.ShapeNaming, Ability.VisualRecognition];
export const spec: ViewSpec = {
    viewId: 'geometry-scene-naming',
    generalLabels: claims,
    compatibility: [requireTargetLabels('geometry-scene-naming', [Area.GeometricIdealization, ...claims])]
};
export const GeometrySceneNamingViewSchema = {} as const;
export type GeometrySceneNamingViewConfig = ConfigFromSchema<typeof GeometrySceneNamingViewSchema>;
