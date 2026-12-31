import {selectExactLabelSetMap} from '../lib/resolvers.ts';
import {withLabelChoices, type LabelChoiceRestriction} from '../types/schema.ts';

/** Resolve an entire correlated mathematical choice while preserving its original mass. */
export function weightedProfiles<T>(profiles: readonly {
    readonly labels: readonly string[];
    readonly value: T;
    readonly weight: number;
}[], restrictions: readonly LabelChoiceRestriction[] = []) {
    const alternatives = profiles.map(profile => profile.labels);
    const resolve = selectExactLabelSetMap(profiles.map(({labels, value}) => [labels, value] as const));
    return [[...new Set(alternatives.flat())], withLabelChoices(resolve, {
        kind: 'alternatives', alternatives, restrictions, weights: profiles.map(profile => profile.weight)
    }), alternatives] as const;
}
