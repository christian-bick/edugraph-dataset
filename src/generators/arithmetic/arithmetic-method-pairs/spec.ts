import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const twoDigitOperands = [Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand] as const;
export const arithmeticMethodProfiles = [
    [[Area.Addition, Scope.NumbersSmaller120, ...twoDigitOperands], 'addition'],
    [[Area.Subtraction, Scope.NumbersSmaller100, ...twoDigitOperands], 'subtraction'],
    [[Area.Multiplication, Scope.NumbersSmaller1000, ...twoDigitOperands], 'multiplication'],
    [[Area.Division, Scope.NumbersSmaller1000, Scope.TwoDigitSmallestOperand, Scope.ThreeDigitLargestOperand,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.ThreeDigitDividend, Scope.TwoDigitDivisor], 'division']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-method-pairs',
    generalLabels: [Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands]
};

const choices = arithmeticMethodProfiles.map(([labels]) => labels);

export const ArithmeticMethodPairsGeneratorSchema = {
    profile: [[...new Set(choices.flat())], selectExactLabelSetMap(arithmeticMethodProfiles), choices]
} as const;

export type ArithmeticMethodPairsGeneratorConfig = ConfigFromSchema<typeof ArithmeticMethodPairsGeneratorSchema>;
