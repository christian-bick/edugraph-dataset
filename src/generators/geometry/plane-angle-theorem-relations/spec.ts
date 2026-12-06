import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const alternatives = [
    [[Area.TriangleAngleSum], 'angle-sum'],
    [[Area.TriangleExteriorAngleTheorem], 'exterior-angle'],
    [[Area.ParallelTransversalAngleTheorem], 'parallel-transversal'],
    [[Area.AATriangleSimilarity], 'aa']
] as const;
const labels = [...new Set(alternatives.flatMap(([capabilities]) => [...capabilities]))];
export const spec: GeneratorSpec = {
    generatorId: 'plane-angle-theorem-relations',
    generalLabels: []
};
export const PlaneAngleTheoremRelationsGeneratorSchema = {
    theorem: [labels, selectExactLabelSetMap(alternatives), alternatives.map(([capabilities]) => capabilities)]
} as const;
export type PlaneAngleTheoremRelationsGeneratorConfig = ConfigFromSchema<typeof PlaneAngleTheoremRelationsGeneratorSchema>;
