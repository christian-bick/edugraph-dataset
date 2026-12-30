import {Area, Scope} from 'edugraph-ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {canonicalRangeLabels, canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {arithmeticOperations, operationNames} from '../helpers.ts';
import {canSampleCanonicalPair, type CanonicalPairConfig} from '../canonical-pair-sampling.ts';

const largestLabels = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand,
    Scope.ThreeDigitLargestOperand, Scope.FourDigitLargestOperand, Scope.MultipleDigitLargestOperand];
const smallestLabels = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand,
    Scope.ThreeDigitSmallestOperand, Scope.MultipleDigitSmallestOperand];
const dividendLabels = [Scope.SingleDigitDividend, Scope.TwoDigitDividend,
    Scope.ThreeDigitDividend, Scope.FourDigitDividend, Scope.MultipleDigitDividend];
const divisorLabels = [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor, Scope.ThreeDigitDivisor, Scope.MultipleDigitDivisor];
const largestWidths = [1, 2, 3, 4, 'multiple'] as const;
const smallestWidths = [1, 2, 3, 'multiple'] as const;

export const canonicalPairContextLabels = [...arithmeticOperations, ...canonicalRangeLabels,
    Scope.NumbersWithNegatives, Scope.NumbersWithZero, Scope.MultiplesOf10, Area.IteratedOperation, Scope.EvenNumbers];

type OperandWidths = Required<Pick<CanonicalPairConfig, 'largestOperandDigits' | 'smallestOperandDigits'>>;

interface WidthChoice {
    labels: string[];
    widths: OperandWidths;
    division: boolean;
    zero?: boolean;
}

// In a nonzero exact division the dividend is at least as large as the divisor.
// For 0 ÷ n the roles reverse. When both have one digit, either form fits.
const choices: WidthChoice[] = largestWidths.flatMap((largestOperandDigits, i) =>
    smallestWidths.slice(0, i + 1).flatMap((smallestOperandDigits, j) => {
        const widths = {largestOperandDigits, smallestOperandDigits};
        const labels = [largestLabels[i]!, smallestLabels[j]!];
        const roles = [...labels, Scope.IntegerDividend, Scope.IntegerDivisor];
        const profiles: WidthChoice[] = [
            {labels, widths, division: false},
            {labels: [...roles, dividendLabels[i]!, divisorLabels[j]!], widths, division: true, zero: i === 0 ? undefined : false}
        ];
        if (j === 0 && i > 0) profiles.push({labels: [...roles, Scope.SingleDigitDividend,
            divisorLabels[Math.min(i, divisorLabels.length - 1)]!], widths, division: true, zero: true});
        return profiles;
    }));
export const operandWidthChoices = choices.map(choice => choice.labels);
export const operandWidthLabels = [...new Set(operandWidthChoices.flat())];

function contextFromSelection(selected: (label: string) => boolean) {
    const operations = arithmeticOperations.filter(selected);
    const rangeLabels = canonicalRangeLabels.filter(selected);
    const profile = canonicalRangeProfiles.find(candidate => candidate.labels.length === rangeLabels.length
        && candidate.labels.every(selected));
    return operations.length === 1 && profile !== undefined ? {
        operation: operationNames[operations[0]!], range: profile.range,
        requireNegative: selected(Scope.NumbersWithNegatives), requireZero: selected(Scope.NumbersWithZero),
        requireMultipleOf10: selected(Scope.MultiplesOf10), requireEqualAddends: selected(Area.IteratedOperation),
        requireEvenResult: selected(Scope.EvenNumbers)
    } : null;
}

/** Range completion may precede the width choice. Final resolution requires all claims. */
export function feasiblePairWidths(selected: (label: string) => boolean, partial = false): OperandWidths | undefined {
    const context = canonicalPairContextLabels.some(selected) ? contextFromSelection(selected) : undefined;
    if (context === null) return undefined;
    const requested = operandWidthLabels.filter(selected);
    return choices.find(choice =>
        (partial || choice.labels.every(selected))
        && (!context || (context.operation === 'division') === choice.division
            && (choice.zero === undefined || choice.zero === context.requireZero))
        && requested.every(label => choice.labels.some(claim => capabilitySatisfies(claim, label)))
        && (!context || canSampleCanonicalPair({...context, ...choice.widths})))?.widths;
}

export const resolveOperandWidths = withLabelChoices(exactResolver((labels: string[]) =>
    feasiblePairWidths(label => labels.includes(label))), {kind: 'alternatives', relation: 'capability',
    alternatives: operandWidthChoices, contextLabels: canonicalPairContextLabels, resolvedContext: true});
