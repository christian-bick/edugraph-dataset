import {Area} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'function-interval-rate-relations',
    generalLabels: [Area.NumericFunction, Area.AverageRateOfChange]
};
export const FunctionIntervalRateRelationsGeneratorSchema = {
    estimated: [[Area.NumericApproximation], hasLabel(Area.NumericApproximation)],
    quadratic: [[Area.QuadraticExpressionDependence], hasLabel(Area.QuadraticExpressionDependence)]
} as const;
export type FunctionIntervalRateRelationsGeneratorConfig = ConfigFromSchema<typeof FunctionIntervalRateRelationsGeneratorSchema>;
