import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.AlgebraicExpressionAddition], 'sum'],
    [[Area.AlgebraicExpressionSubtraction], 'difference'],
    [[Area.AlgebraicExpressionMultiplication], 'product'],
    [[Area.OperationClosure, Scope.IntegerNumbers], 'closure']
] as const;
const choices = profiles.map(([labels]) => labels);

export const PolynomialOperationRelationsGeneratorSchema = {
    relation: [choices.flat(), selectExactLabelSetMap(profiles), choices]
} as const;
export type PolynomialOperationRelationsGeneratorConfig = ConfigFromSchema<typeof PolynomialOperationRelationsGeneratorSchema>;
export const spec: GeneratorSpec = {
    generatorId: 'polynomial-operation-relations',
    generalLabels: [Area.PolynomialExpressionDependence]
};
