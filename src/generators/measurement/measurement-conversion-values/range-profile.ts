import {Scope} from 'edugraph-ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {conversionValueRangeProfiles, conversionValueTuples} from './numeric-domain.ts';
import {numericConversionUnitPairSchema} from './unit-pair-profile.ts';
import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';

export const numericProfileFallbacks = [[Scope.IntegerNumbers], [Scope.DecimalNumbers]] as const;
const resolveSingleUnitProfile = selectExactLabelSetMap([
    [numericProfileFallbacks[0], 'integer'], [numericProfileFallbacks[1], 'decimal']
] as const);
export const mixedMeasureContext = Scope.MultipleMeasurementUnits;

/** The target selects the mathematical subset without adding another receipt field or annotation. */
export const resolveNumericProfile = withLabelChoices(exactResolver((labels: string[]) => {
    const profile = resolveSingleUnitProfile(labels);
    if (!labels.includes(mixedMeasureContext)) return profile;
    return profile === 'decimal' ? 'mixed-decimal' as const : undefined;
}), {kind: 'alternatives', alternatives: numericProfileFallbacks,
    restrictions: [{whenAll: [mixedMeasureContext], alternatives: [numericProfileFallbacks[1]]}],
    contextLabels: [mixedMeasureContext]});

export const conversionRangeChoices = conversionValueRangeProfiles.map(profile => profile.labels);
export const conversionRangeLabels = [...new Set(conversionRangeChoices.flat())];
export const conversionRangeContext = [...numericConversionUnitPairSchema[0], Scope.IntegerNumbers, Scope.DecimalNumbers];

export function permitsConversionValueRange(labels: string[], range: CanonicalNumericRange): boolean {
    const pair = numericConversionUnitPairSchema[1](labels);
    const kind = resolveNumericProfile(labels);
    if (labels.includes(mixedMeasureContext)) {
        return pair !== undefined && kind === 'mixed-decimal' && conversionValueTuples(pair, kind, range).length > 0;
    }
    return pair === undefined || kind === undefined || conversionValueTuples(pair, kind, range).length > 0;
}

export const resolveConversionValueRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range !== undefined && permitsConversionValueRange(labels, range) ? range : undefined;
}), {kind: 'alternatives', alternatives: conversionRangeChoices, relation: 'capability',
    contextLabels: [...conversionRangeContext, mixedMeasureContext], resolvedContext: true});
