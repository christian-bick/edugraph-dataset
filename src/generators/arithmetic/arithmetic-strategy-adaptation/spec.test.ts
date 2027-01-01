import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ArithmeticStrategyAdaptationGenerator} from './generator.ts';

const generator = new ArithmeticStrategyAdaptationGenerator();

it.each([
    [[Area.Addition, Area.AdditionMakeTen], 'complete-ten', [Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100]],
    [[Area.Addition, Area.AdditionCompensation], 'add-by-compensation', [Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100]],
    [[Area.Subtraction, Area.SubtractionThinkAddition], 'subtract-by-counting-up', [Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100]],
    [[Area.Subtraction, Area.SubtractionCompensation], 'subtract-by-equal-adjustment', [Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100]],
    [[Area.Multiplication, Area.MultiplicationPartialProducts], 'multiply-by-distribution', [Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller1000]],
    [[Area.Multiplication, Area.MultiplicationDoublingAndHalving], 'multiply-by-doubling-and-halving', [Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller1000]],
    [[Area.Division, Area.DivisionDividendPartitioning], 'divide-by-splitting', [Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller100,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor]],
    [[Area.Division], 'divide-by-scaling', [Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller100,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor]]
] as const)('exposes an exact mathematical profile for %s', (areas, strategy, profileLabels) => {
    const draw = generateWithLabels(generator, [...areas, ...profileLabels]);
    expect(draw?.data.strategy).toBe(strategy);
    expect(new Set(draw?.labels)).toEqual(new Set([...areas, ...profileLabels]));
});

it('declares invariant arithmetic context separately from exact profile labels', () => {
    expect(generator.spec.generalLabels).toEqual([
        Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.TwoDigitLargestOperand
    ]);
});
