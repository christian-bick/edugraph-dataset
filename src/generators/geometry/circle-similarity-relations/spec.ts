import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {generatorId: 'circle-similarity-relations', generalLabels: [Area.Circle, Area.SimilarityRelation, Area.Translation, Area.Dilation]};
export const CircleSimilarityRelationsGeneratorSchema = {} as const;
export type CircleSimilarityRelationsGeneratorConfig = ConfigFromSchema<typeof CircleSimilarityRelationsGeneratorSchema>;
