import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'additive-change-models',
    generalLabels: [
        Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.SingleDigitSmallestOperand
    ]
};

const profiles = [
    [[Area.Addition, Scope.SingleDigitLargestOperand, Scope.NumbersSmaller10], 'addition'],
    [[Area.Subtraction, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller20], 'subtraction']
] as const;
const choices = profiles.map(([labels]) => labels);

export const AdditiveChangeModelsGeneratorSchema = {
    operation: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type AdditiveChangeModelsGeneratorConfig = ConfigFromSchema<typeof AdditiveChangeModelsGeneratorSchema>;
