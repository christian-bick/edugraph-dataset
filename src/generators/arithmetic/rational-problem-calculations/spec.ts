import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const binary = [
    ['addition', [Area.Addition]], ['subtraction', [Area.Subtraction]], ['multiplication', [Area.Multiplication]],
    ['decimal-by-integer', [Area.Division, Scope.DecimalDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor]],
    ['integer-by-decimal', [Area.Division, Scope.IntegerDividend, Scope.SingleDigitDividend, Scope.DecimalDivisor]],
    ['decimal-by-decimal', [Area.Division, Scope.DecimalDividend, Scope.DecimalDivisor]],
    ['fraction-over-integer', [Area.Division, Area.FractionNotation, Scope.FractionDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor]],
    ['integer-over-fraction', [Area.Division, Area.FractionNotation, Scope.IntegerDividend, Scope.SingleDigitDividend, Scope.FractionDivisor]],
    ['fraction-over-fraction', [Area.Division, Area.FractionNotation, Scope.FractionDividend, Scope.FractionDivisor]]
] as const;
export type BinaryProfile = typeof binary[number][0];

const signed = Scope.NumbersWithNegatives;
const noZero = Scope.NumbersWithoutZero;
export const calculationProfiles = binary.map(([profile, labels]) => [[...labels, Scope.TwoOperands, signed, noZero,
    Scope.NumbersSmaller5], profile] as const);
export const reviewLabels = [Area.Addition, Scope.TwoOperands, signed, Scope.NumbersWithZero, Scope.NumbersSmaller5] as const;
const profiles = [...calculationProfiles, [reviewLabels, 'addition-with-zero-reference'] as const];
const alternatives = profiles.map(([labels]) => labels);
const supported = [...new Set(alternatives.flat())];

// Select the explicitly requested arithmetic before adding range, sign and zero
// labels. In particular, progression to a nested fraction or percent is optional.
const resolveProfile = withLabelChoices(selectExactLabelSetMap(profiles), {
    kind: 'alternatives', alternatives,
    restrictions: [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division].map(operation => ({
        whenAll: [operation], whenNone: [Scope.MultiStep, Area.FractionNotation, Scope.FractionDividend, Scope.FractionDivisor,
            Scope.NumbersWithZero],
        alternatives: calculationProfiles.filter(([labels]) => labels.some(label => label === operation)
            && !labels.some(label => label === Area.FractionNotation)).map(([labels]) => labels)
    }))
});

export const RationalProblemCalculationsGeneratorSchema = {
    profile: [supported, resolveProfile, alternatives]
} as const;
export type RationalProblemCalculationsGeneratorConfig = ConfigFromSchema<typeof RationalProblemCalculationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'rational-problem-calculations',
    generalLabels: [Area.ArithmeticEvaluation, Scope.RationalNumbers]
};
