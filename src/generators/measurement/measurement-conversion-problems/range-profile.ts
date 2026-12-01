import {Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {measurementConversionUnitPairSchema} from '../conversion-schema.ts';
import {conversionStoryRangeProfiles, conversionStoryWidthTuples} from './numeric-domain.ts';

export const resolveStoryNumberKind = selectExactLabelMap([
    [Scope.IntegerNumbers, 'integer'], [Scope.DecimalNumbers, 'decimal']
] as const);
export const storyRangeContext = [...measurementConversionUnitPairSchema[0], Scope.IntegerNumbers, Scope.DecimalNumbers];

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
