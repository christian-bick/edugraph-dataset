import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'dividend-partitioning',
    generalLabels: [
        Area.DivisionDividendPartitioning, Scope.IntegerNumbers, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.ThreeDigitDividend, Scope.SingleDigitDivisor,
        Scope.ThreeDigitLargestOperand, Scope.SingleDigitSmallestOperand
    ]
};

export const DividendPartitioningGeneratorSchema = {
    maximum: [[Scope.NumbersSmaller1000], selectExactLabelMap([[Scope.NumbersSmaller1000, 1000]] as const)]
} as const;

export type DividendPartitioningGeneratorConfig = ConfigFromSchema<typeof DividendPartitioningGeneratorSchema>;
