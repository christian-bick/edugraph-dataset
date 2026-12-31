import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {operandWidthChoices, resolveOperandWidths} from './operand-width.ts';

describe('canonical operand width resolution', () => {
    it('resolves both extrema and their nonoverlapping multiple-digit profiles', () => {
        for (const choice of operandWidthChoices) expect(resolveOperandWidths(choice)).toBeDefined();
        expect(resolveOperandWidths([Scope.TwoDigitLargestOperand, Scope.SingleDigitSmallestOperand,
            Scope.MultipleDigitLargestOperand])).toEqual({largestOperandDigits: 2, smallestOperandDigits: 1});
        expect(resolveOperandWidths([Scope.MultipleDigitLargestOperand, Scope.MultipleDigitSmallestOperand]))
            .toEqual({largestOperandDigits: 'multiple', smallestOperandDigits: 'multiple'});
    });
    it('rejects partial, inconsistent and unsupported requests', () => {
        expect(resolveOperandWidths([])).toBeUndefined();
        expect(resolveOperandWidths([Scope.SingleDigitLargestOperand, Scope.TwoDigitSmallestOperand])).toBeUndefined();
        expect(resolveOperandWidths([Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand,
            Scope.SingleDigitSmallestOperand])).toBeUndefined();
        expect(resolveOperandWidths([Area.Addition, Scope.TwoDigitLargestOperand, Scope.SingleDigitSmallestOperand,
            Scope.NumbersSmaller5])).toBeUndefined();
    });
});
