import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ArithmeticStrategyAdaptationGenerator} from './generator.ts';

const generator = new ArithmeticStrategyAdaptationGenerator();

it.each([
    [Area.Addition, 'addition', [Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100]],
    [Area.Subtraction, 'subtraction', [Scope.TwoDigitSmallestOperand, Scope.NumbersSmaller100]],
    [Area.Multiplication, 'multiplication', [Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller1000]],
    [Area.Division, 'division', [Scope.SingleDigitSmallestOperand, Scope.NumbersSmaller100,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor]]
] as const)('exposes an exact mathematical profile for %s', (area, operation, profileLabels) => {
    const draw = generateWithLabels(generator, [area, ...profileLabels]);
    expect(draw?.data.operation).toBe(operation);
    expect(draw?.labels).toEqual([area, ...profileLabels]);
});

it('declares invariant arithmetic context separately from exact profile labels', () => {
    expect(generator.spec.generalLabels).toEqual([
        Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.TwoDigitLargestOperand
    ]);
});
