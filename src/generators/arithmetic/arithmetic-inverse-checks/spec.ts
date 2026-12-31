import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-inverse-checks',
    generalLabels: [
        Scope.Base10, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller100
    ]
};

const profiles = [
    [[Area.Addition, Area.Subtraction, Scope.TwoDigitSmallestOperand, Scope.NumbersLarger20], 'additive'],
    [[Area.Multiplication, Area.Division, Scope.SingleDigitSmallestOperand, Scope.NumbersLarger5,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor], 'multiplicative']
] as const;

const choices = profiles.map(([labels]) => labels);
export const ArithmeticInverseChecksGeneratorSchema = {
    profile: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type ArithmeticInverseChecksGeneratorConfig = ConfigFromSchema<typeof ArithmeticInverseChecksGeneratorSchema>;
