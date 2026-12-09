import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable], 'signed-model'],
    [[Area.AverageRateOfChange, Area.ConstantTerm], 'signed-parameters']
] as const;
const alternatives = relations.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'signed-affine-quantity',
    generalLabels: [Area.NumericFunction, Area.Equation, Area.AffineExpressionDependence]
};
export const SignedAffineQuantityGeneratorSchema = {
    relations: [[...new Set(alternatives.flat())], selectExactLabelSetMap(relations), alternatives],
    twoVariables: [[Scope.TwoVariables], hasLabel(Scope.TwoVariables)]
} as const;
export type SignedAffineQuantityGeneratorConfig = ConfigFromSchema<typeof SignedAffineQuantityGeneratorSchema>;
