import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {weightedProfiles} from '../../weighted-profiles.ts';
import type {ArithmeticAdaptiveStrategyKind} from '../../../types/problems.ts';

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-strategy-adaptation',
    generalLabels: [
        Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.TwoDigitLargestOperand
    ]
};

const additive = [Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100];
const multiplicative = [Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller1000];
const divisive = [Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller100, Scope.IntegerDividend,
    Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor];
const profiles = [
    [[Area.Addition, Area.AdditionMakeTen, ...additive], 'complete-ten'],
    [[Area.Addition, Area.AdditionCompensation, ...additive], 'add-by-compensation'],
    [[Area.Subtraction, Area.SubtractionThinkAddition, ...additive], 'subtract-by-counting-up'],
    [[Area.Subtraction, Area.SubtractionCompensation, ...additive], 'subtract-by-equal-adjustment'],
    [[Area.Multiplication, Area.MultiplicationPartialProducts, ...multiplicative], 'multiply-by-distribution'],
    [[Area.Multiplication, Area.MultiplicationDoublingAndHalving, ...multiplicative], 'multiply-by-doubling-and-halving'],
    [[Area.Division, Area.DivisionDividendPartitioning, ...divisive], 'divide-by-splitting'],
    [[Area.Division, ...divisive], 'divide-by-scaling']
] as const satisfies readonly (readonly [readonly string[], ArithmeticAdaptiveStrategyKind])[];

export const ArithmeticStrategyAdaptationGeneratorSchema = {
    strategy: weightedProfiles<ArithmeticAdaptiveStrategyKind>(profiles.map(([labels, value]) => ({labels, value, weight: 1})))
} as const;

export type ArithmeticStrategyAdaptationGeneratorConfig = ConfigFromSchema<typeof ArithmeticStrategyAdaptationGeneratorSchema>;
