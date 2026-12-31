import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.AdditionStandardAlgorithm, Scope.NumbersSmaller20], 'addition'],
    [[Area.SubtractionStandardAlgorithm, Scope.NumbersSmaller20], 'subtraction'],
    [[Area.MultiplicationStandardAlgorithm, Scope.NumbersSmaller10000], 'multiplication'],
    [[Area.DivisionStandardAlgorithm, Scope.DecimalDividend, Scope.DecimalDivisor, Scope.NumbersSmaller100], 'division']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'decimal-method-comparison',
    generalLabels: [
        Scope.Base10, Scope.DecimalNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithZero, Scope.TwoOperands
    ]
};

export const DecimalMethodComparisonGeneratorSchema = {
    operation: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type DecimalMethodComparisonGeneratorConfig = ConfigFromSchema<typeof DecimalMethodComparisonGeneratorSchema>;
