import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Area.ShapeNaming, Ability.VisualRecognition];
const features = [Area.Point, Area.Line, Area.LineSegment, Area.Angle, Area.Plane, Area.RectangularPrism, Area.RightCircularCylinder];
export const spec: ViewSpec = {
    viewId: 'geometry-scene-naming',
    generalLabels: claims,
    compatibility: [requireTargetLabels('geometry-scene-naming', [Area.GeometricIdealization, ...claims]), {
        id: 'single-scene-feature',
        dependencies: features.map(label => ({scope: 'generator', label})),
        predicate: context => features.some(label => context.exact('generator', label))
    }]
};
export const GeometrySceneNamingViewSchema = {} as const;
export type GeometrySceneNamingViewConfig = ConfigFromSchema<typeof GeometrySceneNamingViewSchema>;
