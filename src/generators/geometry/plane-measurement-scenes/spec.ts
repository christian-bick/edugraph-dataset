import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const scenes = [
    [[Area.AreaCalculation, Area.Rectangle, Scope.SquareCentimeterScale], {figure: 'rectangle', goal: 'region'}],
    [[Area.AreaCalculation, Area.Triangle, Scope.SquareCentimeterScale], {figure: 'triangle', goal: 'region'}],
    [[Area.AreaCalculation, Area.Circle, Area.Pi, Scope.SquareCentimeterScale], {figure: 'circle', goal: 'region'}],
    [[Area.PerimeterCalculation, Area.Rectangle], {figure: 'rectangle', goal: 'boundary'}],
    [[Area.PerimeterCalculation, Area.Triangle], {figure: 'triangle', goal: 'boundary'}],
    [[Area.CircumferenceCalculation, Area.Circle, Area.Pi], {figure: 'circle', goal: 'boundary'}]
] as const;
const choices = scenes.map(([labels]) => labels);
const resolver = selectExactLabelSetMap(scenes);
withLabelChoices(resolver, {...resolver.labelChoices!, relation: 'capability'});

export const spec: GeneratorSpec = {
    generatorId: 'plane-measurement-scenes', generalLabels: [Scope.CentimeterScale]
};

export const PlaneMeasurementScenesGeneratorSchema = {
    scene: [[...new Set(choices.flat())], resolver, choices]
} as const;
export type PlaneMeasurementScenesGeneratorConfig = ConfigFromSchema<typeof PlaneMeasurementScenesGeneratorSchema>;
