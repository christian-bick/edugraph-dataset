import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [Area.ParallelismRelation, 'parallel'],
    [Area.PerpendicularityRelation, 'perpendicular']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'coordinate-line-relations',
    generalLabels: [Area.Slope, Scope.CartesianCoordinateSystem]
};
export const CoordinateLineRelationsGeneratorSchema = {
    relation: [relations.map(([area]) => area), selectExactLabelMap(relations)]
} as const;
export type CoordinateLineRelationsGeneratorConfig = ConfigFromSchema<typeof CoordinateLineRelationsGeneratorSchema>;
