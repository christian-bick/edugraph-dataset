import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const families = [
    [[Area.AffineExpressionDependence], 'linear'], [[Area.QuadraticExpressionDependence], 'quadratic'],
    [[Area.ExponentialExpressionDependence], 'exponential']
] as const;
const choices = families.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'contextual-function-workspace', generalLabels: [Area.AlgebraicModeling, Area.NumericFunction]
};
export const ContextualFunctionWorkspaceGeneratorSchema = {
    family: [choices.flat(), selectExactLabelSetMap(families), choices]
} as const;
export type ContextualFunctionWorkspaceGeneratorConfig = ConfigFromSchema<typeof ContextualFunctionWorkspaceGeneratorSchema>;
