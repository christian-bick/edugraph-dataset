import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'geometric-scene-features',
    generalLabels: [Area.GeometricIdealization]
};

const profiles = [
    [Area.Point, 'point'], [Area.Line, 'line'], [Area.LineSegment, 'line-segment'], [Area.Angle, 'angle'],
    [Area.Plane, 'plane'], [Area.RectangularPrism, 'prism'], [Area.RightCircularCylinder, 'cylinder'], [Area.ParallelismRelation, 'parallel'],
    [Area.PerpendicularityRelation, 'perpendicular'], [Area.IntersectionRelation, 'intersection']
] as const;
export const GeometricSceneFeaturesGeneratorSchema = {
    profile: [profiles.map(([area]) => area), selectExactLabelMap(profiles), profiles.map(([area]) => [area])]
} as const;
export type GeometricSceneFeaturesGeneratorConfig = ConfigFromSchema<typeof GeometricSceneFeaturesGeneratorSchema>;
