import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-error-traces',
    generalLabels: [
        Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands
    ]
};

const twoDigitOperands = [Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand] as const;
const mixedDigitOperands = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand] as const;
const profiles = [
    [[Area.Addition, ...twoDigitOperands, Scope.NumbersLarger20, Scope.NumbersSmaller1000], 'addition'],
    [[Area.Subtraction, ...twoDigitOperands, Scope.NumbersLarger20, Scope.NumbersSmaller100], 'subtraction'],
    [[Area.Multiplication, ...mixedDigitOperands, Scope.NumbersSmaller1000], 'multiplication'],
    [[Area.Division, ...mixedDigitOperands, Scope.NumbersSmaller100,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor], 'division']
] as const;
const profileChoices = profiles.map(([labels]) => labels);

export const ArithmeticErrorTracesGeneratorSchema = {
    operation: [[...new Set(profileChoices.flat())], selectExactLabelSetMap(profiles), profileChoices]
} as const;

export type ArithmeticErrorTracesGeneratorConfig = ConfigFromSchema<typeof ArithmeticErrorTracesGeneratorSchema>;
