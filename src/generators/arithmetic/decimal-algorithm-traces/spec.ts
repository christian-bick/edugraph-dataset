import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.AdditionStandardAlgorithm, Scope.NumbersSmaller20, Scope.NumbersWithZero], 'addition'],
    [[Area.SubtractionStandardAlgorithm, Scope.NumbersSmaller20, Scope.NumbersWithZero], 'subtraction'],
    [[Area.MultiplicationStandardAlgorithm, Scope.NumbersSmaller10000, Scope.NumbersWithoutZero], 'multiplication'],
    [[Area.DivisionStandardAlgorithm, Scope.NumbersSmaller100, Scope.DecimalDividend, Scope.DecimalDivisor, Scope.NumbersWithZero], 'division']
] as const;
const alternatives = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'decimal-algorithm-traces',
    generalLabels: [Scope.Base10, Scope.DecimalNumbers, Scope.NumbersWithoutNegatives, Scope.TwoOperands]
};
export const DecimalAlgorithmTracesGeneratorSchema = {
    operation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type DecimalAlgorithmTracesGeneratorConfig = ConfigFromSchema<typeof DecimalAlgorithmTracesGeneratorSchema>;
