import {Scope} from 'edugraph-ts';
import {exactResolver, withLabelChoices} from '../../types/schema.ts';

const largest = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand,
    Scope.ThreeDigitLargestOperand, Scope.FourDigitLargestOperand];
const dividend = [Scope.SingleDigitDividend, Scope.TwoDigitDividend, Scope.ThreeDigitDividend];
const divisor = [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor];

/** In these two positive integer families a division always has dividend ≥ divisor.
 * Bind both integer roles and both widths in the same choice as the larger input. */
export function derivedWidths(maximum: number, divisions: readonly (readonly [number, number])[],
    context: readonly string[], feasible: (labels: string[], width: number, divisorDigits?: number) => boolean) {
    const choices: {labels: string[]; width: number; divisorDigits?: number}[] = [
        ...largest.slice(0, maximum).map((label, index) => ({labels: [label], width: index + 1})),
        ...divisions.map(([width, divisorDigits]) => ({width, divisorDigits,
            labels: [largest[width - 1]!, Scope.IntegerDividend, Scope.IntegerDivisor,
                dividend[width - 1]!, divisor[divisorDigits - 1]!]}))
    ];
    const alternatives = choices.map(choice => choice.labels);
    const supported = [...new Set(alternatives.flat())];
    function select(labels: string[]) {
        const selected = supported.filter(label => labels.includes(label));
        const choice = choices.find(item => item.labels.length === selected.length
            && item.labels.every(label => selected.includes(label)));
        return choice && (!context.some(label => labels.includes(label))
            || feasible(labels, choice.width, choice.divisorDigits)) ? choice.width : undefined;
    }
    return {supported, select, field: [supported, withLabelChoices(exactResolver(select), {
        kind: 'alternatives', relation: 'capability', alternatives, contextLabels: context, resolvedContext: true
    }), alternatives] as const};
}
