import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {expressionFrames} from './range-profile.ts';

const relations = [
    [[Area.AlgebraicExpression, Scope.RationalNumbers], 'plain'],
    [[Area.ArithmeticExpression, Area.Term, Scope.RationalNumbers], 'numeric-terms'],
    [[Area.AlgebraicExpression, Area.Term], 'symbolic-terms'],
    [[Area.ArithmeticExpression, Area.Factor, Scope.RationalNumbers], 'numeric-factors'],
    [[Area.AlgebraicExpression, Area.Factor], 'symbolic-factors'],
    [[Area.AlgebraicExpression, Area.Coefficient], 'symbolic-coefficient'],
    [[Area.ArithmeticExpression, Area.Addition, Scope.RationalNumbers], 'numeric-sum'],
    [[Area.AlgebraicExpression, Area.Addition], 'symbolic-sum'],
    [[Area.ArithmeticExpression, Area.Multiplication, Scope.RationalNumbers], 'numeric-product'],
    [[Area.AlgebraicExpression, Area.Multiplication], 'symbolic-product'],
    [[Area.ArithmeticExpression, Area.Division, Scope.RationalNumbers], 'numeric-quotient'],
    [[Area.AlgebraicExpression, Area.Division], 'symbolic-quotient'],
    [[Area.ArithmeticExpression, Area.GroupingSymbol, Area.Operand, Scope.RationalNumbers], 'numeric-grouped'],
    [[Area.AlgebraicExpression, Area.GroupingSymbol, Area.Operand], 'symbolic-grouped'],
    [[Area.AlgebraicExpression, Area.NumericSubstitution, Area.OrderOfOperations], 'substitution'],
    [[Area.AlgebraicExpression, Area.AlgebraicModeling], 'modeling']
] as const;
// These symbolic frames all display integral constants or coefficients. Integer
// presence describes those values; it does not assert a domain for the unbound variable.
// Count explicit occurrences across the entire written expression, including
// nested groups: a + (x) and a / (x) have two; a * (x + b) has three.
const countForRelation = (value: string): readonly string[] => value.endsWith('-sum') || value.endsWith('-quotient')
    ? [Scope.TwoOperands] : value.endsWith('-product') || value === 'numeric-grouped' ? [Scope.ThreeOperands] : [];
const frames = relations.flatMap(([labels, value]) => expressionFrames([
    ...labels, ...(value.startsWith('symbolic-') ? [Scope.IntegerNumbers] : []), ...countForRelation(value),
    ...(value.endsWith('-quotient') ? [Scope.IntegerDividend, Scope.SingleDigitDividend] : [])
], value));
const alternatives = frames.map(([labels]) => labels);
// Preserve the explicitly requested role and kind. Coefficient specializes
// Factor, and symbolic integer literals alone cannot supply a rational frame.
const resolveFrame = selectWeightedLabelSetMap(frames, {
    restrictions: [Area.Factor, Scope.RationalNumbers].map(claim => ({
        whenAll: [claim], alternatives: alternatives.filter(labels => labels.includes(claim))
    }))
});
const powers = [[[], 'none'], [[Area.Exponentiation, Scope.IntegerExponent], 'allow-zero'],
    [[Area.Exponentiation, Scope.IntegerExponent, Scope.PositiveExponent], 'positive']] as const;

export const spec: GeneratorSpec = {
    generatorId: 'algebra-expressions',
    generalLabels: [],
    compatibility: [{
        id: 'algebra-power-substitution',
        description: 'Powered calculations belong to the substitution and precedence relation.',
        dependencies: [{scope: 'generator', label: Area.Exponentiation}, {scope: 'generator', label: Area.NumericSubstitution}],
        predicate: labels => !labels.has('generator', Area.Exponentiation) || labels.has('generator', Area.NumericSubstitution)
    }]
};

export const AlgebraExpressionsGeneratorSchema = {
    frame: [[...new Set(alternatives.flat())], resolveFrame, alternatives],
    power: [[Area.Exponentiation, Scope.IntegerExponent, Scope.PositiveExponent], selectExactLabelSetMap(powers), powers.map(([labels]) => labels)]
} as const;
export type AlgebraExpressionsGeneratorConfig = ConfigFromSchema<typeof AlgebraExpressionsGeneratorSchema>;
