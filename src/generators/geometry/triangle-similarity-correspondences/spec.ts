import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'triangle-similarity-correspondences',
    generalLabels: [Area.SimilarityRelation, Area.Triangle, Area.Dilation]
};
export const TriangleSimilarityCorrespondencesGeneratorSchema = {} as const;
export type TriangleSimilarityCorrespondencesGeneratorConfig = ConfigFromSchema<
    typeof TriangleSimilarityCorrespondencesGeneratorSchema
>;
