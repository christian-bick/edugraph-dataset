import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.Denominator, Area.AlgebraicExpressionAddition], 'sum'],
    [[Area.Denominator, Area.AlgebraicExpressionSubtraction], 'difference'],
    [[Area.Denominator, Area.AlgebraicExpressionMultiplication], 'product'],
    [[Area.Denominator, Area.AlgebraicExpressionDivision], 'quotient'],
    [[Area.OperationClosure, Scope.RationalNumbers], 'closure']
] as const;
const choices = relations.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'rational-expression-operations',
    generalLabels: [Area.RationalExpressionDependence]
};
export const RationalExpressionOperationsGeneratorSchema = {
    relation: [Array.from(new Set(choices.flat())), selectExactLabelSetMap(relations), choices]
} as const;
export type RationalExpressionOperationsGeneratorConfig = ConfigFromSchema<typeof RationalExpressionOperationsGeneratorSchema>;
