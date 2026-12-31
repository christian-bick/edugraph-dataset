import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-known-fact-transfer',
    generalLabels: [Area.Equation, Area.PlaceValue, Scope.TwoOperands, Scope.IntegerNumbers, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller1000000, Scope.MultipleDigitLargestOperand]
};

const profiles = [
    [[Area.Addition, Scope.MultipleDigitSmallestOperand], 'addition'],
    [[Area.Subtraction, Scope.MultipleDigitSmallestOperand], 'subtraction'],
    [[Area.Multiplication, Scope.SingleDigitSmallestOperand], 'multiplication'],
    [[Area.Division, Scope.SingleDigitSmallestOperand, Scope.IntegerDividend, Scope.IntegerDivisor,
        Scope.MultipleDigitDividend, Scope.SingleDigitDivisor], 'division']
] as const;
const operationChoices = profiles.map(([labels]) => labels);

export const ArithmeticKnownFactTransferGeneratorSchema = {
    operation: [[...new Set(operationChoices.flat())], selectExactLabelSetMap(profiles), operationChoices]
} as const;

export type ArithmeticKnownFactTransferGeneratorConfig = ConfigFromSchema<typeof ArithmeticKnownFactTransferGeneratorSchema>;
