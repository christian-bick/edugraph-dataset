import {Scope} from 'edugraph-ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {roundingPlaces} from './endpoint-profile.ts';
import {roundingDomain} from './domain.ts';

export const places = roundingPlaces.map(([label]) => label);
export const zeros = [Scope.NumbersWithZero, Scope.NumbersWithoutZero];
const contextLabels = [...places, ...zeros];

// Keep range order and admit partial requests whenever at least one endpoint is possible.
const profiles = canonicalRangeProfiles.map(({range, labels}) => ({
    labels,
    alternatives: roundingPlaces.flatMap(([label, place]) => zeros
        .filter(zero => roundingDomain(place, zero === Scope.NumbersWithZero, range).count > 0)
        .map(zero => [...labels, label, zero]))
})).filter(profile => profile.alternatives.length > 0);
export const rangeChoices = profiles.map(({labels}) => labels);
export const rangeLabels = [...new Set(rangeChoices.flat())];
export const roundingLabels = [...contextLabels, ...rangeLabels];
const alternatives = profiles.flatMap(profile => profile.alternatives);

function admits(labels: string[]) {
    const requested = roundingLabels.filter(label => labels.includes(label));
    return alternatives.some(choice => requested.every(label => choice.includes(label)));
}

export const resolvePlace = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = places.filter(label => labels.includes(label));
    return selected.length === 1 && admits(labels) ? selected[0] : undefined;
}), {kind: 'alternatives', alternatives: places.map(label => [label]), contextLabels: [...rangeLabels, ...zeros]});
export const resolveZero = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = zeros.filter(label => labels.includes(label));
    return selected.length === 1 && admits(labels) ? selected[0] === Scope.NumbersWithZero : undefined;
}), {kind: 'alternatives', alternatives: zeros.map(label => [label]), contextLabels: [...places, ...rangeLabels], resolvedContext: true});

export function supportedRange(labels: string[]) {
    const range = resolveCanonicalRangeFromLabels(labels);
    if (!range || !contextLabels.some(label => labels.includes(label))) return range;
    const selectedPlaces = roundingPlaces.filter(([label]) => labels.includes(label));
    const selectedZeros = zeros.filter(label => labels.includes(label));
    if (selectedPlaces.length !== 1 || selectedZeros.length !== 1) return undefined;
    const place = selectedPlaces[0]![1];
    const zero = selectedZeros[0] === Scope.NumbersWithZero;
    return roundingDomain(place, zero, range).count > 0 ? range : undefined;
}

export const resolveRange = withLabelChoices(exactResolver(supportedRange), {
    kind: 'alternatives', relation: 'capability', alternatives: rangeChoices, contextLabels, resolvedContext: true
});
