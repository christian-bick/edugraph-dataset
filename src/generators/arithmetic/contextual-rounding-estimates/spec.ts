import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'contextual-rounding-estimates',
    generalLabels: [
        Area.IntegerRounding, Scope.Base10, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.ThreeDigitLargestOperand, Scope.ThreeDigitSmallestOperand
    ]
};

const profiles = [
    [[Area.Addition, Scope.NumbersSmaller1000], 'addition'],
    [[Area.Subtraction, Scope.NumbersSmaller1000], 'subtraction'],
    [[Area.Multiplication, Scope.NumbersSmaller100000], 'multiplication'],
    [[Area.Division, Scope.NumbersSmaller1000, Scope.IntegerDividend, Scope.IntegerDivisor,
        Scope.ThreeDigitDividend, Scope.ThreeDigitDivisor], 'division']
] as const;

const choices = profiles.map(([labels]) => labels);
export const ContextualRoundingEstimatesGeneratorSchema = {
    operation: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type ContextualRoundingEstimatesGeneratorConfig = ConfigFromSchema<typeof ContextualRoundingEstimatesGeneratorSchema>;
