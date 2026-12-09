import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.Exponentiation, Area.FunctionInversion], 'equivalence'],
    [[Area.Exponentiation, Area.EquationSolving], 'inverse-equation'],
    [[Area.ExponentialExpressionDependence, Area.EquationSolving], 'model-equation'],
    [[Area.ExponentialExpressionDependence, Area.NumericApproximation], 'model-estimate']
] as const;
const choices = relations.map(([labels]) => labels);
export const spec: GeneratorSpec = {generatorId: 'exponential-logarithm-relations', generalLabels: [Area.Logarithm]};
export const ExponentialLogarithmRelationsGeneratorSchema = {
    relation: [Array.from(new Set(choices.flat())), selectExactLabelSetMap(relations), choices]
} as const;
export type ExponentialLogarithmRelationsGeneratorConfig = ConfigFromSchema<typeof ExponentialLogarithmRelationsGeneratorSchema>;
