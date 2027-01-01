import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Exponentiation, Scope.PositiveExponent, Scope.IntegerExponent, Scope.IntegerNumbers,
        Scope.NumbersSmaller1000000, Scope.NumbersWithoutZero, Scope.TwoOperands,
        Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand], 'power'],
    [[Area.Root, Area.NumericApproximation, Scope.IrrationalNumbers, Scope.NumbersSmaller1000, Scope.NumbersWithZero, Scope.SingleOperand], 'root']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'power-root-method-traces',
    generalLabels: [Area.Iteration, Scope.Base10, Scope.NumbersWithoutNegatives]
};
export const PowerRootMethodTracesGeneratorSchema = {
    operation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type PowerRootMethodTracesGeneratorConfig = ConfigFromSchema<typeof PowerRootMethodTracesGeneratorSchema>;
