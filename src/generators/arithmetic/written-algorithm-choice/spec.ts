import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'written-algorithm-choice',
    generalLabels: [
        Scope.TwoOperands, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersSmaller1000000
    ]
};

const addSubtractScopes = [Scope.NumbersWithoutZero, Scope.MultipleDigitSmallestOperand, Scope.MultipleDigitLargestOperand] as const;
const profiles = [
    [[Area.AdditionStandardAlgorithm, ...addSubtractScopes], 'addition'],
    [[Area.SubtractionStandardAlgorithm, ...addSubtractScopes], 'subtraction'],
    [[Area.MultiplicationStandardAlgorithm, Scope.NumbersWithoutZero, Scope.TwoDigitSmallestOperand, Scope.FourDigitLargestOperand],
        'multiplication']
] as const;
const profileChoices = profiles.map(([labels]) => labels);

export const WrittenAlgorithmChoiceGeneratorSchema = {
    operation: [[...new Set(profileChoices.flat())], selectExactLabelSetMap(profiles), profileChoices]
} as const;

export type WrittenAlgorithmChoiceGeneratorConfig = ConfigFromSchema<typeof WrittenAlgorithmChoiceGeneratorSchema>;
