import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

// Rates are quarter ticks and elapsed times half-hour ticks. In this domain
// all fractional operands are presented in terminating decimal form.
const ratePairs = [-1, -2, -3, -5].flatMap(rate => [1, 2, 3, 4, 5].map(hours => ({rate, hours})));
export const rateDomains = {
    multiplication: ratePairs,
    'division-decimals': ratePairs.filter(p => p.hours % 2 !== 0),
    'division-mixed': ratePairs.filter(p => p.hours % 2 === 0 && p.rate * p.hours % 8 !== 0),
    'division-integers': ratePairs.filter(p => p.rate * p.hours % 8 === 0)
} as const;
const operations = [
    [[Area.Addition], 'addition', 1],
    [[Area.Multiplication], 'multiplication', 1],
    [[Area.Division, Scope.DecimalDividend, Scope.DecimalDivisor], 'division-decimals', 12 / 20],
    [[Area.Division, Scope.DecimalDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor], 'division-mixed', 7 / 20],
    [[Area.Division, Scope.IntegerDividend, Scope.IntegerDivisor, Scope.SingleDigitDividend, Scope.SingleDigitDivisor,
        Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand], 'division-integers', 1 / 20]
] as const;
const choices = operations.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'rational-operation-contexts',
    generalLabels: [
        Scope.RationalNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero,
        Scope.NumbersSmaller5, Scope.TwoOperands
    ]
};

export const RationalOperationContextsGeneratorSchema = {
    operation: [[...new Set(choices.flat())], selectWeightedLabelSetMap(operations), choices]
} as const;
export type RationalOperationContextsGeneratorConfig = ConfigFromSchema<typeof RationalOperationContextsGeneratorSchema>;
