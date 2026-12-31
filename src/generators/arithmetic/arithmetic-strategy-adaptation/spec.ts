import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-strategy-adaptation',
    generalLabels: [
        Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.TwoDigitLargestOperand
    ]
};

const profiles = [
    [[Area.Addition, Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100], 'addition'],
    [[Area.Subtraction, Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100], 'subtraction'],
    [[Area.Multiplication, Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller1000], 'multiplication'],
    [[Area.Division, Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller100,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor], 'division']
] as const;

const choices = profiles.map(([labels]) => labels);
export const ArithmeticStrategyAdaptationGeneratorSchema = {
    operation: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type ArithmeticStrategyAdaptationGeneratorConfig = ConfigFromSchema<typeof ArithmeticStrategyAdaptationGeneratorSchema>;
