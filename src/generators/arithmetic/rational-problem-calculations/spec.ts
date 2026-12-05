import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const binary = [
    ['addition', [Area.Addition]], ['subtraction', [Area.Subtraction]], ['multiplication', [Area.Multiplication]],
    ['division', [Area.Division]],
    ['fraction-over-integer', [Area.Division, Area.FractionNotation, Scope.FractionDividend, Scope.IntegerDivisor]],
    ['integer-over-fraction', [Area.Division, Area.FractionNotation, Scope.IntegerDividend, Scope.FractionDivisor]],
    ['fraction-over-fraction', [Area.Division, Area.FractionNotation, Scope.FractionDividend, Scope.FractionDivisor]]
] as const;
export type BinaryProfile = typeof binary[number][0];

const signed = Scope.NumbersWithNegatives;
const nonnegative = Scope.NumbersWithoutNegatives;
const noZero = Scope.NumbersWithoutZero;
const includesZero = Scope.NumbersWithZero;
const binaryProfiles = binary.map(([profile, labels]) => [[...labels, Scope.TwoOperands, signed, noZero,
    Scope.NumbersSmaller5], profile] as const);

const calculationChain = [Scope.MultiStep, Scope.ThreeOperands] as const;
const formLabels = [...calculationChain, nonnegative, noZero, Scope.NumbersSmaller100] as const;
const multistepProfiles = [
    [[...formLabels, Area.DecimalEquivalence], 'decimal-form'],
    [[...formLabels, Area.PercentageEquivalence], 'percentage-form'],
    [[...calculationChain, signed, includesZero, Scope.NumbersSmaller5], 'tool'],
    [[...calculationChain, Area.NumericApproximation, signed, noZero, Scope.NumbersSmaller10], 'estimate']
] as const;

export const calculationProfiles = [...binaryProfiles, ...multistepProfiles];
const alternatives = calculationProfiles.map(([labels]) => labels);
const supported = [...new Set(alternatives.flat())];
const binaryLabels = [...new Set(binary.flatMap<string>(([, labels]) => labels))];
const multiStepAreas = [Area.DecimalEquivalence, Area.PercentageEquivalence, Area.NumericApproximation];

// Select the explicitly requested arithmetic before adding range, sign and zero
// labels. In particular, progression to a nested fraction or percent is optional.
const resolveProfile = withLabelChoices(selectExactLabelSetMap(calculationProfiles), {
    kind: 'alternatives', alternatives,
    restrictions: [
        ...binary.map(([, labels], index) => ({whenAll: labels,
            whenNone: [Scope.MultiStep, ...binaryLabels.filter(label => !labels.some(member => member === label))],
            alternatives: [binaryProfiles[index]![0]]})),
        {whenAll: [Scope.MultiStep], whenNone: multiStepAreas, alternatives: [multistepProfiles[2][0]]},
        {whenAll: [Area.DecimalEquivalence], whenNone: [Area.PercentageEquivalence], alternatives: [multistepProfiles[0][0]]},
        {whenAll: [Area.PercentageEquivalence], alternatives: [multistepProfiles[1][0]]},
        {whenAll: [Area.NumericApproximation], alternatives: [multistepProfiles[3][0]]},
        ...[signed, nonnegative, includesZero, noZero].map(label => ({whenAll: [label],
            alternatives: alternatives.filter(bundle => bundle.some(member => member === label))}))
    ]
});

export const RationalProblemCalculationsGeneratorSchema = {
    profile: [supported, resolveProfile, alternatives]
} as const;
export type RationalProblemCalculationsGeneratorConfig = ConfigFromSchema<typeof RationalProblemCalculationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'rational-problem-calculations',
    generalLabels: [Area.ArithmeticEvaluation, Scope.RationalNumbers]
};
