import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
const criteria = [
    [Area.SSSTriangleCongruence, 'sss-congruence'],
    [Area.SASTriangleCongruence, 'sas-congruence'],
    [Area.ASATriangleCongruence, 'asa-congruence'],
    [Area.AATriangleSimilarity, 'aa-similarity'],
    [Area.SASTriangleSimilarity, 'sas-similarity'],
    [Area.SSSTriangleSimilarity, 'sss-similarity']
] as const;
export const spec: GeneratorSpec = {generatorId: 'triangle-criteria-relations', generalLabels: []};
export const TriangleCriteriaRelationsGeneratorSchema = {
    criterion: [criteria.map(([area]) => area), selectExactLabelMap(criteria)]
} as const;
export type TriangleCriteriaRelationsGeneratorConfig = ConfigFromSchema<typeof TriangleCriteriaRelationsGeneratorSchema>;
