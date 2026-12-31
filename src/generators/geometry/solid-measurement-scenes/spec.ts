import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const figures = [
    [[Area.RectangularPrism], 'rectangular-prism'], [[Area.Pyramid], 'square-pyramid'],
    [[Area.RightCircularCylinder, Area.Pi], 'cylinder'], [[Area.RightCircularCone, Area.Pi], 'cone'], [[Area.Sphere, Area.Pi], 'sphere']
] as const;
const objects = [
    [[Area.SurfaceAreaCalculation, Scope.SquareCentimeterScale], 'surface'], [[Area.VolumeCalculation, Scope.CubicCentimeterScale], 'interior']
] as const;
const scenes = figures.flatMap(([shapeLabels, figure]) => objects.map(([measureLabels, goal]) =>
    [[...shapeLabels, ...measureLabels], {figure, goal}] as const));
const choices = scenes.map(([labels]) => labels);
const resolver = selectExactLabelSetMap(scenes);
withLabelChoices(resolver, {...resolver.labelChoices!, relation: 'capability'});

export const spec: GeneratorSpec = {
    generatorId: 'solid-measurement-scenes', generalLabels: [Scope.CentimeterScale, Scope.ThreeDimensional]
};

export const SolidMeasurementScenesGeneratorSchema = {
    scene: [[...new Set(choices.flat())], resolver, choices]
} as const;
export type SolidMeasurementScenesGeneratorConfig = ConfigFromSchema<typeof SolidMeasurementScenesGeneratorSchema>;
