import {Scope} from 'edugraph-ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {measurementConversionUnitPairSchema} from '../conversion-schema.ts';
import {conversionStoryRangeProfiles, conversionStoryTuples, conversionStoryWidthTuples} from './numeric-domain.ts';
import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';

export const resolveStoryNumberKind = selectExactLabelMap([
    [Scope.IntegerNumbers, 'integer'], [Scope.DecimalNumbers, 'decimal']
] as const);
export const storyRangeChoices = conversionStoryRangeProfiles.map(profile => profile.labels);
export const storyRangeLabels = [...new Set(storyRangeChoices.flat())];
export const storyRangeContext = [...measurementConversionUnitPairSchema[0], Scope.IntegerNumbers, Scope.DecimalNumbers];
export function permitsConversionStoryRange(labels: string[], range: CanonicalNumericRange): boolean {
    const pair = measurementConversionUnitPairSchema[1](labels);
    const kind = resolveStoryNumberKind(labels);
    return pair === undefined || kind === undefined || conversionStoryTuples(pair, kind, range).length > 0;
}
export const resolveConversionStoryRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range !== undefined && permitsConversionStoryRange(labels, range) ? range : undefined;
}), {kind: 'alternatives', alternatives: storyRangeChoices, relation: 'capability',
    contextLabels: storyRangeContext, resolvedContext: true});


export const storyNumericProfiles = conversionStoryRangeProfiles.flatMap(({labels, range}) =>
    ([false, 2, 3, 4] as const).map(largestDigits => ({range, largestDigits,
        labels: [...labels, ...(largestDigits === false ? [] : [largestDigits === 2 ? Scope.TwoDigitLargestOperand
            : largestDigits === 3 ? Scope.ThreeDigitLargestOperand : Scope.FourDigitLargestOperand])]})));
export const storyNumericChoices = storyNumericProfiles.map(({labels}) => labels);
export const storyNumericLabels = [...new Set(storyNumericChoices.flat())];

export function permitsStoryNumericProfile(labels: string[], profile: typeof storyNumericProfiles[number]): boolean {
    const kind = resolveStoryNumberKind(labels), pair = measurementConversionUnitPairSchema[1](labels);
    if (kind !== undefined && (kind === 'integer' ? profile.largestDigits === false : profile.largestDigits !== false)) return false;
    return pair === undefined || kind === undefined
        || conversionStoryWidthTuples(pair, kind, profile.range, profile.largestDigits).length > 0;
}
export function storyNumericProfileFromLabels(labels: string[]) {
    const selected = labels.filter(label => storyNumericLabels.includes(label));
    return storyNumericProfiles.find(profile => profile.labels.length === selected.length
        && profile.labels.every(label => selected.includes(label)));
}
export const resolveStoryNumericProfile = withLabelChoices(exactResolver((labels: string[]) => {
    const profile = storyNumericProfileFromLabels(labels);
    return profile && permitsStoryNumericProfile(labels, profile)
        ? {range: profile.range, largestDigits: profile.largestDigits} : undefined;
}), {kind: 'alternatives', alternatives: storyNumericChoices,
    contextLabels: storyRangeContext, resolvedContext: true});
