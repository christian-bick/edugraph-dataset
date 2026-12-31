import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.NumericApproximation, Scope.PositiveExponent, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives], 'large'],
    [[Area.NumericApproximation, Scope.NegativeExponent, Scope.RationalNumbers, Scope.NumbersWithNegatives], 'small'],
    [[Area.NumericApproximation, Area.Division, Scope.RationalNumbers, Scope.NumbersWithoutNegatives,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.MultipleDigitDividend, Scope.MultipleDigitDivisor,
        Scope.MultipleDigitSmallestOperand, Scope.MultipleDigitLargestOperand], 'factor-large'],
    [[Area.NumericApproximation, Area.Division, Scope.RationalNumbers, Scope.NumbersWithNegatives,
        Scope.DecimalDividend, Scope.DecimalDivisor], 'factor-small'],
    [[Area.Exponentiation, Scope.RationalNumbers, Scope.NumbersWithoutNegatives], 'calculator-positive'],
    [[Area.Exponentiation, Scope.RationalNumbers, Scope.NumbersWithNegatives], 'calculator-negative'],
    [[Area.Exponentiation, Area.DecimalNotation, Scope.RationalNumbers, Scope.NumbersWithoutNegatives,
        Scope.PositiveExponent, Scope.NumbersSmaller10000000], 'context-form']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'scientific-notation-quantities',
    generalLabels: [Scope.IntegerExponent, Scope.NumbersWithoutZero],
    compatibility: [{
        id: 'exact-decimal-notation-request',
        dependencies: [{scope: 'generator', label: Area.DecimalNotation}, {scope: 'target', label: Area.DecimalNotation}],
        predicate: labels => !labels.exact('generator', Area.DecimalNotation) || labels.has('target', Area.DecimalNotation)
    }]
};
export const ScientificNotationQuantitiesGeneratorSchema = {
    profile: [[...new Set(profiles.flatMap<string>(([labels]) => labels))],
        selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type ScientificNotationQuantitiesGeneratorConfig = ConfigFromSchema<typeof ScientificNotationQuantitiesGeneratorSchema>;
