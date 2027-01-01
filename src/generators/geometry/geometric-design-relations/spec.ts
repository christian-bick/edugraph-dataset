import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'geometric-design-relations',
    generalLabels: [Area.GeometricIdealization]
};
const profiles = [[Area.SymmetryRelation, 'mirror'], [Area.CongruenceRelation, 'fit'], [Area.SimilarityRelation, 'scale'],
    [Area.ParallelismRelation, 'parallel'], [Area.PerpendicularityRelation, 'perpendicular']] as const;
export const GeometricDesignRelationsGeneratorSchema = {
    relation: [profiles.map(([label]) => label), selectExactLabelMap(profiles), profiles.map(([label]) => [label])]
} as const;
export type GeometricDesignRelationsGeneratorConfig = ConfigFromSchema<typeof GeometricDesignRelationsGeneratorSchema>;
