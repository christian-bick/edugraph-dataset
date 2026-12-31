import {Scope} from 'edugraph-ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {multiplicationDomain} from './domain.ts';

export const operandDigitProfileFallbacks = [
    [Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand],
    [Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand],
    [Scope.SingleDigitSmallestOperand, Scope.ThreeDigitLargestOperand],
    [Scope.SingleDigitSmallestOperand, Scope.FourDigitLargestOperand],
    [Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand]
] as const;

const profiles = [
    [operandDigitProfileFallbacks[0], 'one-by-one'],
    [operandDigitProfileFallbacks[1], 'one-by-two'],
    [operandDigitProfileFallbacks[2], 'one-by-three'],
    [operandDigitProfileFallbacks[3], 'one-by-four'],
    [operandDigitProfileFallbacks[4], 'two-by-two']
] as const;

export type OperandDigitProfile = typeof profiles[number][1];

const operandDigitProfileFromLabels = selectExactLabelSetMap(profiles);
export const contextLabels: string[] = [...new Set(operandDigitProfileFallbacks.flat())];

export const permitsRange = (labels: string[], range: Parameters<typeof multiplicationDomain>[1]): boolean => {
    const selected = labels.filter(label => contextLabels.includes(label));
    if (!selected.length) return true;
    const profile = profiles.find(([bundle]) =>
        bundle.length === selected.length && bundle.every(label => selected.includes(label)));
    return profile !== undefined && multiplicationDomain(profile[1], range).length > 0;
};

const ranges = canonicalRangeProfiles.filter(({range}) => range.max <= 100000 && [0, 5].includes(range.min)
    && profiles.some(([, profile]) => multiplicationDomain(profile, range).length > 0));
export const rangeChoices = ranges.map(({labels}) => labels);
export const rangeLabels = [...new Set(rangeChoices.flat())];

export const resolveOperandDigitProfile = withLabelChoices(exactResolver((labels: string[]) => {
    const profile = operandDigitProfileFromLabels(labels);
    const requested = rangeLabels.filter(label => labels.includes(label));
    return profile && ranges.some(range => requested.every(label => range.labels.includes(label))
        && multiplicationDomain(profile, range.range).length > 0) ? profile : undefined;
}), {...operandDigitProfileFromLabels.labelChoices!, contextLabels: rangeLabels});

export const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && permitsRange(labels, range) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: rangeChoices, contextLabels, resolvedContext: true});
