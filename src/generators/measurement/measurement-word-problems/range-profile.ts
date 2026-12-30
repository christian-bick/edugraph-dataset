import {Area, Scope} from 'edugraph-ts';
import {
    canonicalRangeLabelChoices,
    canonicalRangeProfiles,
    resolveCanonicalRangeFromLabels
} from '../../../lib/canonical-range-labels.ts';
import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import type {ArithmeticOperation} from '../../../types/problems.ts';
import {measurementIntegerTuples} from './integer-domain.ts';
import {
    measurementWordProblemOperandDigitChoices,
    resolveMeasurementWordProblemOperandDigits
} from './operation-labels.ts';

export const measurementRangeChoices = canonicalRangeLabelChoices([5, 10, 20, 100]);
export const measurementRangeLabels = [...new Set(measurementRangeChoices.flat())];
const operations = [
    [Area.Addition, 'addition'], [Area.Subtraction, 'subtraction'],
    [Area.Multiplication, 'multiplication'], [Area.Division, 'division']
] as const;
const numberLabels = [Scope.IntegerNumbers, Scope.FractionNumbers, Scope.DecimalNumbers];
const selectNumberKind = selectExactLabelSetMap([
    [[Scope.IntegerNumbers], 'integer'],
    [[Scope.FractionNumbers, Scope.ProperFractions], 'fraction'],
    [[Scope.DecimalNumbers], 'decimal']
] as const);

/** Preserve the integer completion previously imposed by the integer-only range guard. */
export const resolveMeasurementNumberKind = withLabelChoices(exactResolver((labels: string[]) => {
    const requested = [...numberLabels, Scope.ProperFractions].some(label => labels.includes(label));
    return requested ? selectNumberKind(labels) : 'integer';
}), {
    ...selectNumberKind.labelChoices!, kind: 'alternatives', defaults: [{labels: [Scope.IntegerNumbers]}]
});
const digitLabels = [...new Set(measurementWordProblemOperandDigitChoices.flat())];
export const measurementRangeContext = [...operations.map(([label]) => label), ...numberLabels, ...digitLabels];

const selectedOperation = (labels: readonly string[]): ArithmeticOperation | undefined =>
    operations.find(([label]) => labels.includes(label))?.[1];

/** No payload inspection: this checks the generator's authored, finite mathematical support. */
export function permitsMeasurementRange(labels: readonly string[], range: CanonicalNumericRange): boolean {
    const integer = labels.includes(Scope.IntegerNumbers) && !labels.includes(Scope.FractionNumbers);
    if (numberLabels.some(label => labels.includes(label)) && !integer) {
        const decimalAddition = labels.includes(Scope.DecimalNumbers) && selectedOperation(labels) === 'addition';
        return range.min === 0 && (range.max === 5 || decimalAddition && range.max === 10);
    }
    const operation = selectedOperation(labels);
    if (!operation) return true;
    const digits = labels.includes(Scope.SingleDigitLargestOperand) ? 1
        : labels.includes(Scope.TwoDigitLargestOperand) ? 2 : undefined;
    const smallest = labels.includes(Scope.SingleDigitSmallestOperand) ? 1
        : labels.includes(Scope.TwoDigitSmallestOperand) ? 2 : undefined;
    return measurementIntegerTuples(operation, range, digits, smallest).length > 0;
}

export const resolveMeasurementRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range !== undefined && permitsMeasurementRange(labels, range) ? range : undefined;
}), {
    kind: 'alternatives', alternatives: measurementRangeChoices, relation: 'capability',
    defaults: [
        {whenAll: [Scope.FractionNumbers], labels: [Scope.NumbersSmaller5]},
        ...[Area.Subtraction, Area.Multiplication, Area.Division].map(operation => ({
            whenAll: [Scope.DecimalNumbers, operation], labels: [Scope.NumbersSmaller5]
        }))
    ],
    contextLabels: measurementRangeContext, resolvedContext: true
});

/** A single compatibility predicate governs both planning and direct extraction. */
export function permitsMeasurementDigits(labels: readonly string[]): boolean {
    const operation = selectedOperation(labels);
    const fraction = labels.includes(Scope.FractionNumbers);
    const integer = labels.includes(Scope.IntegerNumbers) && !fraction;
    if (!operation) return false;
    const division = operation === 'division';
    if (division !== labels.includes(Scope.SingleDigitDivisor)) return false;
    if (division && !labels.includes(integer ? Scope.IntegerDividend : fraction ? Scope.FractionDividend : Scope.DecimalDividend)) return false;
    const smallest = labels.includes(Scope.SingleDigitSmallestOperand) || labels.includes(Scope.TwoDigitSmallestOperand);
    if (integer) return smallest;
    if (smallest) return false;
    return operation === 'multiplication' ? labels.includes(Scope.SingleDigitLargestOperand)
        : !labels.includes(Scope.SingleDigitLargestOperand);
}

/** Direct extraction chooses only widths supported by the requested number/operation/range context. */
export const resolveMeasurementOperandDigits = withLabelChoices(exactResolver((labels: string[]) => {
    const digits = resolveMeasurementWordProblemOperandDigits(labels);
    const operation = selectedOperation(labels);
    const hasNumberKind = numberLabels.some(label => labels.includes(label));
    if (!operation || !hasNumberKind) return digits;
    const integer = labels.includes(Scope.IntegerNumbers) && !labels.includes(Scope.FractionNumbers);
    if (!permitsMeasurementDigits(labels)) return undefined;
    const requestedRange = labels.filter(label => measurementRangeLabels.includes(label));
    if (integer && requestedRange.length && !canonicalRangeProfiles.some(profile =>
        profile.range.max <= 100
        && requestedRange.every(label => profile.labels.includes(label))
        && permitsMeasurementRange(labels, profile.range))) return undefined;
    return digits;
}), {
    kind: 'alternatives', alternatives: measurementWordProblemOperandDigitChoices, relation: 'capability',
    contextLabels: [...operations.map(([label]) => label), ...numberLabels, ...measurementRangeLabels],
    resolvedContext: true
});
