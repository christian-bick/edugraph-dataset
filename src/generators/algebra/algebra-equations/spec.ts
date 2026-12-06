import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const elementary = [
    [[Area.NumericSubstitution, Area.RelationSatisfaction], 'instantiated-predicate'],
    [[Area.SolutionSet, Area.EquationSolving], 'finite-extension'],
    // These relations retain their nonnegative mathematical domain. Algebraic
    // examples intentionally omit generic sign/zero classification labels.
    [[Area.AlgebraicModeling, Area.EquationSolving, Area.Addition], 'nonnegative-sum-preimage'],
    [[Area.AlgebraicModeling, Area.EquationSolving, Area.Multiplication], 'nonnegative-product-preimage']
] as const;
const twoStep = [Area.EquationSolving, Scope.SingleVariable, Scope.MultiStep] as const;
const relations = [...elementary,
    [twoStep, 'two-step-symbolic'],
    [[...twoStep, Area.AlgebraicModeling], 'two-step-model'],
    [[...twoStep, Area.ArithmeticEvaluation], 'two-step-comparison']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'algebra-equations', generalLabels: [Area.Equation, Scope.ExpressionOnOneSide, Scope.RationalNumbers]
};
export const AlgebraEquationsGeneratorSchema = {
    relation: [[...new Set(relations.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(relations),
        elementary.map(([labels]) => labels)]
} as const;
export type AlgebraEquationsGeneratorConfig = ConfigFromSchema<typeof AlgebraEquationsGeneratorSchema>;
