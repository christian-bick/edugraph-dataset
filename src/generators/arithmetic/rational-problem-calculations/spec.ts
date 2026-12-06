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
const noZero = Scope.NumbersWithoutZero;
export const calculationProfiles = binary.map(([profile, labels]) => [[...labels, Scope.TwoOperands, signed, noZero,
    Scope.NumbersSmaller5], profile] as const);
const alternatives = calculationProfiles.map(([labels]) => labels);
const supported = [...new Set(alternatives.flat())];
const binaryLabels = [...new Set(binary.flatMap<string>(([, labels]) => labels))];

// Select the explicitly requested arithmetic before adding range, sign and zero
// labels. In particular, progression to a nested fraction or percent is optional.
const resolveProfile = withLabelChoices(selectExactLabelSetMap(calculationProfiles), {
    kind: 'alternatives', alternatives,
    restrictions: binary.map(([, labels], index) => ({whenAll: labels,
        whenNone: [Scope.MultiStep, ...binaryLabels.filter(label => !labels.some(member => member === label))],
        alternatives: [calculationProfiles[index]![0]]}))
});

export const RationalProblemCalculationsGeneratorSchema = {
    profile: [supported, resolveProfile, alternatives]
} as const;
export type RationalProblemCalculationsGeneratorConfig = ConfigFromSchema<typeof RationalProblemCalculationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'rational-problem-calculations',
    generalLabels: [Area.ArithmeticEvaluation, Scope.RationalNumbers]
};
