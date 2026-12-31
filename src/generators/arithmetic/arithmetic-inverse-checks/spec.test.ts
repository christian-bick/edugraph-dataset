import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ArithmeticInverseChecksGenerator} from './generator.ts';

const generator = new ArithmeticInverseChecksGenerator();

it.each([
    [[Area.Addition, Area.Subtraction], [Scope.TwoDigitSmallestOperand, Scope.NumbersLarger20]],
    [[Area.Multiplication, Area.Division], [Scope.SingleDigitSmallestOperand, Scope.NumbersLarger5,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor]]
] as const)('resolves both authored operations in one mathematical profile', (areas, rangeAndWidths) => {
    const profile = [...areas, ...rangeAndWidths];
    const draw = generateWithLabels(generator, profile);
    expect(draw?.labels).toEqual(profile);
});

it('declares invariant arithmetic context separately from exact profile labels', () => {
    expect(generator.spec.generalLabels).toEqual([
        Scope.Base10, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.TwoOperands, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller100
    ]);
});
