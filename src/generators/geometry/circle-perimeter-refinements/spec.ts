import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'circle-perimeter-refinements',
    generalLabels: [Area.Circle, Area.Pi, Area.CircumferenceCalculation, Area.Equation, Area.SimilarityRelation]
};
export const CirclePerimeterRefinementsGeneratorSchema = {} as const;
export type CirclePerimeterRefinementsGeneratorConfig = ConfigFromSchema<typeof CirclePerimeterRefinementsGeneratorSchema>;
