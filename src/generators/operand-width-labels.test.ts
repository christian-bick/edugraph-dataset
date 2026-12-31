import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {operandWidthLabels} from './operand-width-labels.ts';

it('keeps distinct extrema across assessed equations, including zero and negative operands', () => {
    expect(operandWidthLabels([0, -11], [-13, 19], [0, 100])).toEqual([
        Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand,
        Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand
    ].sort());
    expect(operandWidthLabels([1000, 10000])).toEqual([
        Scope.MultipleDigitLargestOperand, Scope.MultipleDigitSmallestOperand
    ]);
    expect(operandWidthLabels([100, 1000])).toEqual([
        Scope.FourDigitLargestOperand, Scope.ThreeDigitSmallestOperand
    ]);
    expect(operandWidthLabels()).toEqual([]);
    expect(() => operandWidthLabels([])).toThrow('integer');
    expect(() => operandWidthLabels([0.5])).toThrow('integer');
});
