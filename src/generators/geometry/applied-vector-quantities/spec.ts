import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {generatorId: 'applied-vector-quantities', generalLabels: [Area.Vector, Area.AlgebraicModeling]};
export const AppliedVectorQuantitiesGeneratorSchema = {} as const;
export type AppliedVectorQuantitiesGeneratorConfig = ConfigFromSchema<typeof AppliedVectorQuantitiesGeneratorSchema>;
