import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'polygon-symmetry-relations',
    generalLabels: [Area.SymmetryRelation, Area.Rotation, Area.Reflection]
};
const shapes = [
    [Area.Rectangle, 'rectangle'],
    [Area.Parallelogram, 'parallelogram'],
    [Area.Trapezoid, 'trapezoid'],
    [Area.RegularPolygon, 'regular']
] as const;
export const PolygonSymmetryRelationsGeneratorSchema = {
    polygon: [shapes.map(([area]) => area), selectExactLabelMap(shapes)]
} as const;
export type PolygonSymmetryRelationsGeneratorConfig = ConfigFromSchema<typeof PolygonSymmetryRelationsGeneratorSchema>;
