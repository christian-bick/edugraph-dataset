import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const alternatives = [
    [[Area.RightTriangle, Area.LengthCalculation, Scope.TwoDimensional], 'plane'],
    [[Area.RightTriangle, Area.LengthCalculation, Scope.ThreeDimensional], 'space'],
    [[Area.CoordinateDistance], 'coordinate']
] as const;
const labels = [...new Set(alternatives.flatMap(([capabilities]) => [...capabilities]))];
export const spec: GeneratorSpec = {
    generatorId: 'pythagorean-length-relations',
    generalLabels: [Area.PythagoreanTheorem]
};
export const PythagoreanLengthRelationsGeneratorSchema = {
    context: [labels, selectExactLabelSetMap(alternatives), alternatives.map(([capabilities]) => capabilities)]
} as const;
export type PythagoreanLengthRelationsGeneratorConfig = ConfigFromSchema<typeof PythagoreanLengthRelationsGeneratorSchema>;
