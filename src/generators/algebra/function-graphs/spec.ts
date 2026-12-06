import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.AffineExpressionDependence, Area.Equation], 'affine'],
    [[Area.AverageRateOfChange], 'quadratic'],
    [[Area.FunctionMonotonicity, Area.FunctionSlope], 'piecewise']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'function-graphs',
    generalLabels: [Area.NumericFunction]
};

export const FunctionGraphsGeneratorSchema = {
    relation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type FunctionGraphsGeneratorConfig = ConfigFromSchema<typeof FunctionGraphsGeneratorSchema>;
