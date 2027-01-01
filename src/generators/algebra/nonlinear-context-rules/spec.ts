import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.QuadraticExpressionDependence, Area.FunctionExtrema], 'quadratic'],
    [[Area.ExponentialExpressionDependence], 'exponential'],
    [[Area.InverseProportionalDependence], 'inverse']
] as const;
const choices = profiles.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'nonlinear-context-rules', generalLabels: [Area.FunctionDomain, Area.NumericFunction]
};
export const NonlinearContextRulesGeneratorSchema = {
    family: [choices.flat(), selectExactLabelSetMap(profiles), choices]
} as const;
export type NonlinearContextRulesGeneratorConfig = ConfigFromSchema<typeof NonlinearContextRulesGeneratorSchema>;
