import {selectExactLabelSetMap} from './resolvers.ts';
import {withLabelChoices, type ResolverFn, type LabelChoiceContract, type LabelChoiceRestriction} from '../types/schema.ts';

/** Deterministic mathematical profiles with explicit native-domain probability masses. */
export function selectWeightedLabelSetMap<
    const TMappings extends readonly (readonly [readonly string[], unknown, number])[]
>(mappings: TMappings, options?: {readonly restrictions?: readonly LabelChoiceRestriction[]}): ResolverFn<TMappings[number][1] | undefined> {
    if (!mappings.length || mappings.some(([, , weight]) => !Number.isFinite(weight) || weight <= 0)) {
        throw new Error('Profile masses must be nonempty, positive and finite.');
    }
    const resolver = selectExactLabelSetMap(mappings.map(([labels, value]) => [labels, value] as const));
    const contract = resolver.labelChoices as Extract<LabelChoiceContract, {kind: 'alternatives'}>;
    return withLabelChoices(resolver, {...contract, weights: mappings.map(([, , weight]) => weight),
        ...(options?.restrictions ? {restrictions: options.restrictions} : {})}) as
        ResolverFn<TMappings[number][1] | undefined>;
}
