import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const sources = [
    [[Area.PolynomialFactorTheorem, Area.FunctionZeros], 'factored'],
    [[Area.FunctionZeros], 'factored'],
    [[Area.NumericFunction, Area.FunctionEndBehavior], 'graph-expanded'],
    [[Area.NumericFunction, Area.FunctionEndBehavior, Area.FunctionZeros], 'factored'],
    [[Area.PolynomialRewriting], 'identity'],
    [[Area.PolynomialRewriting, Area.NumericSubstitution], 'specialized-identity'],
    [[Area.AlgebraicExpression, Area.AlgebraicEquivalence], 'structural-product'],
    [[Area.AlgebraicExpression, Area.DifferenceOfSquaresIdentity], 'difference-of-squares'],
    [[Area.AlgebraicExpression, Area.BinomialSquareIdentities], 'binomial-square']
] as const;
const alternatives = sources.map(([labels]) => labels);
// The standalone resolver and the planner select one complete mathematical profile, even
// when a requested ancestor (such as algebraic equivalence) is supplied by its identity.
const selectSource = selectWeightedLabelSetMap(sources.map(([labels, source]) => [labels, source, 1] as const));

export const spec: GeneratorSpec = {
    generatorId: 'polynomial-forms',
    generalLabels: [Area.PolynomialExpressionDependence, Scope.SingleVariable],
    compatibility: [{
        id: 'preserve-polynomial-graphing-claims',
        dependencies: [Area.FunctionEndBehavior, Area.PolynomialFactorTheorem].flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => [Area.FunctionEndBehavior, Area.PolynomialFactorTheorem].every(label =>
            context.exact('target', label) === context.exact('generator', label))
    }]
};
export const PolynomialFormsGeneratorSchema = {
    source: [Array.from(new Set(alternatives.flat())), selectSource, alternatives]
} as const;
export type PolynomialFormsGeneratorConfig = ConfigFromSchema<typeof PolynomialFormsGeneratorSchema>;
