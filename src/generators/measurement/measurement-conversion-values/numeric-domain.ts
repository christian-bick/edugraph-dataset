import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {CANONICAL_RANGE_THRESHOLDS, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {isPoweredConversionPair, type NumericConversionPairId, poweredConversionPairs} from '../../../types/numeric-conversion-pairs.ts';
import type {MeasurementConversionNumericExamples} from '../../../types/problems.ts';
import {decimalLargerHundredths, integerLargerHundredths} from '../helpers.ts';
import {numericConversionPairs} from './unit-pair-profile.ts';

type NumberKind = MeasurementConversionNumericExamples['numberKind'];
export type ConversionValueProfile = NumberKind | 'mixed-decimal';
const mixedUnitPairs = new Set<NumericConversionPairId>([
    'kilometer-meter', 'meter-centimeter', 'kilogram-gram', 'liter-milliliter', 'hour-minute', 'minute-second'
]);
type Tuple = readonly [number, number];

/** Both required equalities and their factor determine the canonical range. */
function valueGroups(factor: number, candidates: readonly number[]): Map<number, Tuple[]> {
    const groups = new Map<number, Tuple[]>();
    for (const first of candidates) for (const second of candidates) {
        if (first === second) continue;
        const maximum = Math.max(factor, first / 100, second / 100, first * factor / 100, second * factor / 100);
        const upper = CANONICAL_RANGE_THRESHOLDS.find(bound => maximum <= bound)!;
        if (!groups.has(upper)) groups.set(upper, []);
        groups.get(upper)!.push([first, second]);
    }
    return groups;
}

const domains = new Map<string, Map<number, Tuple[]>>();
for (const factor of [16, 60, 100, 1000]) {
    domains.set(`${factor}:integer`, valueGroups(factor, integerLargerHundredths));
    domains.set(`${factor}:decimal`, valueGroups(factor, decimalLargerHundredths));
}
for (const factor of [60, 100, 1000]) {
    const wholeAndRemainder = decimalLargerHundredths.filter(value => value >= 100 && (value * factor) % 100 === 0);
    domains.set(`${factor}:mixed-decimal`, valueGroups(factor, wholeAndRemainder));
}
// Both displayed sources witness the intended range even when the powered factor is still unknown.
const poweredLargerHundredths = decimalLargerHundredths.filter(value => value > 10 && value < 100);
for (const {factor} of Object.values(poweredConversionPairs)) {
    domains.set(`${factor}:decimal`, valueGroups(factor, poweredLargerHundredths));
}

export const conversionValueRangeProfiles = canonicalRangeProfiles.filter(profile => profile.range.min === 0
    && [...domains.values()].some(groups => groups.has(profile.range.max)));

export function conversionValueTuples(
    pairId: NumericConversionPairId, kind: ConversionValueProfile, range: CanonicalNumericRange
): readonly Tuple[] {
    if (!conversionValueRangeProfiles.some(profile => Object.entries(profile.range)
        .every(([key, value]) => range?.[key as keyof CanonicalNumericRange] === value))) return [];
    const pair = numericConversionPairs[pairId];
    if (!pair || kind === 'integer' && (pair.id === 'euro-cent' || isPoweredConversionPair(pair))) return [];
    if (kind === 'mixed-decimal' && !mixedUnitPairs.has(pairId)) return [];
    return domains.get(`${pair.factor}:${kind}`)?.get(range.max) ?? [];
}
