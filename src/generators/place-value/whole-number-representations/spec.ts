import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'whole-number-representations',
    generalLabels: [
        Area.PlaceValue, Area.Sum, Scope.IntegerNumbers, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithZero, Scope.TwoOperands,
        Scope.SingleDigitSmallestOperand, Scope.MultipleDigitLargestOperand
    ]
};

export const WholeNumberRepresentationsGeneratorSchema = {
    maximum: [[Scope.NumbersSmaller1000000], selectExactLabelMap([
        [Scope.NumbersSmaller1000000, 1_000_000]
    ] as const)]
} as const;

export type WholeNumberRepresentationsGeneratorConfig = ConfigFromSchema<typeof WholeNumberRepresentationsGeneratorSchema>;
