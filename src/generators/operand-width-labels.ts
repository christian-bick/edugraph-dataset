import {Scope} from 'edugraph-ts';

const smallest = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand, Scope.ThreeDigitSmallestOperand];
const largest = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand,
    Scope.FourDigitLargestOperand];

/** Each array contains one assessed integer expression's operands, without its result. */
export function operandWidthLabels(...expressions: readonly (readonly number[])[]): string[] {
    const labels = new Set<string>();
    for (const operands of expressions) {
        if (!operands.length || !operands.every(Number.isSafeInteger)) throw new Error('Expected integer operands.');
        const digits = operands.map(operand => String(Math.abs(operand)).length);
        labels.add(smallest[Math.min(...digits) - 1] ?? Scope.MultipleDigitSmallestOperand);
        labels.add(largest[Math.max(...digits) - 1] ?? Scope.MultipleDigitLargestOperand);
    }
    return [...labels].sort();
}
