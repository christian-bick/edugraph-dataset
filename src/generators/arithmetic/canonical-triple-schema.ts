import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeLabelChoices, canonicalRangeLabels, canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../lib/canonical-range-labels.ts';
import {hasLabel} from '../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../types/schema.ts';
import {arithmeticOperations, operationNames} from './helpers.ts';
import {canSampleCanonicalTriple, type CanonicalTripleConfig, type TripleWidths} from './canonical-triple-sampling.ts';
import {arithmeticTripleSchema} from './arithmetic-triple-schema.ts';
import {generatorLabelRule} from '../compatibility-rules.ts';

export const canonicalTripleFields = {
    ...arithmeticTripleSchema,
    requireMultipleOf10: [[Scope.MultiplesOf10], hasLabel(Scope.MultiplesOf10)]
} as const;

const smallest = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand,
    Scope.ThreeDigitSmallestOperand, Scope.MultipleDigitSmallestOperand];
const largest = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand,
    Scope.FourDigitLargestOperand, Scope.MultipleDigitLargestOperand];
export const tripleWidths = largest.flatMap((large, i) => smallest.slice(0, i + 1).map((small, j) => ({
    labels: [small, large], value: {smallest: j + 1, largest: i + 1} satisfies TripleWidths
})));
const widthLabels = [...smallest, ...largest];
const contextLabels = [...arithmeticOperations, Scope.NumbersWithZero, Scope.MultiplesOf10,
    Area.CommutativeLaw, Area.AssociativeLaw, Area.DistributiveLaw];

function tripleConfig(selected: (label: string) => boolean, operandWidths: TripleWidths): CanonicalTripleConfig | null {
    const operations = arithmeticOperations.filter(selected);
    const rangeLabels = canonicalRangeLabels.filter(selected);
    const profile = canonicalRangeProfiles.find(candidate => candidate.labels.length === rangeLabels.length && candidate.labels.every(selected));
    const operation = selected(Area.DistributiveLaw) && selected(Area.Multiplication)
        ? Area.Multiplication : operations.length === 1 ? operations[0] : undefined;
    return operation !== undefined && profile !== undefined ? {
        operation: operationNames[operation], range: profile.range, requireZero: selected(Scope.NumbersWithZero),
        requireMultipleOf10: selected(Scope.MultiplesOf10), requireTwoDigitOperands: false, operandWidths,
        useCommutativeLaw: selected(Area.CommutativeLaw), useAssociativeLaw: selected(Area.AssociativeLaw),
        useDistributiveLaw: selected(Area.DistributiveLaw)
    } : null;
}

function admittedWidths(selected: (label: string) => boolean, partial = false) {
    const requested = widthLabels.filter(selected);
    const requireTwoDigitAddends = partial && selected(Area.Addition) && selected(Scope.TwoDigitLargestOperand)
        && !smallest.some(selected) && !selected(Area.DistributiveLaw);
    return tripleWidths.find(({labels, value}) => {
        if (!partial && labels.length !== requested.length || requested.some(label => !labels.includes(label))) return false;
        if (requireTwoDigitAddends && value.smallest !== 2) return false;
        if (!contextLabels.some(selected) && !canonicalRangeLabels.some(selected)) return true;
        const config = tripleConfig(selected, value);
        return config !== null && canSampleCanonicalTriple(config);
    })?.value;
}

export const canonicalTripleDomainRule = generatorLabelRule('canonical-triple-domain', [
    ...contextLabels, ...widthLabels, ...canonicalRangeLabels
], selected => admittedWidths(selected) !== undefined);

export const resolveCanonicalTripleRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    if (range === undefined || !arithmeticOperations.some(label => labels.includes(label))) return range;
    return admittedWidths(label => labels.includes(label), true) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: canonicalRangeLabelChoices(),
    contextLabels: [...contextLabels, ...widthLabels], resolvedContext: true});

const choices = tripleWidths.map(({labels}) => labels);
const resolveWidths = withLabelChoices(exactResolver((labels: string[]) =>
    admittedWidths(label => labels.includes(label))), {kind: 'alternatives', alternatives: choices,
    contextLabels: [...contextLabels, ...canonicalRangeLabels], resolvedContext: true,
    restrictions: [{whenAll: [Area.Addition, Scope.TwoDigitLargestOperand],
        whenNone: [Area.DistributiveLaw, Scope.SingleDigitSmallestOperand],
        alternatives: [[Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand]]}]
});
export const canonicalTripleWidths = [widthLabels, resolveWidths, choices] as const;
