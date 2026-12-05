import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.AreaCalculation], 'area'],
    [[Area.CircumferenceCalculation], 'circumference'],
    [[Area.AreaCalculation, Area.CircumferenceCalculation], 'area-circumference']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'circle-measure-relations',
    generalLabels: [Area.Circle, Area.Pi, Area.Equation]
};
export const CircleMeasureRelationsGeneratorSchema = {
    profile: [[Area.AreaCalculation, Area.CircumferenceCalculation], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type CircleMeasureRelationsGeneratorConfig = ConfigFromSchema<typeof CircleMeasureRelationsGeneratorSchema>;
