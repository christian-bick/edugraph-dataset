import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'plane-similarity-relations',
    generalLabels: [Area.SimilarityRelation, Area.GeometricTransformations, Scope.TwoDimensional]
};
export const PlaneSimilarityRelationsGeneratorSchema = {} as const;
export type PlaneSimilarityRelationsGeneratorConfig = ConfigFromSchema<typeof PlaneSimilarityRelationsGeneratorSchema>;
