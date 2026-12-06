import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const CircleAreaCircumferenceRelationsGeneratorSchema = {} as const;
export type CircleAreaCircumferenceRelationsGeneratorConfig = ConfigFromSchema<typeof CircleAreaCircumferenceRelationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'circle-area-circumference-relations',
    generalLabels: [Area.Circle, Area.Pi, Area.Equation, Area.AreaCalculation, Area.CircumferenceCalculation]
};
