import {selectExactLabelSetMap} from '../../lib/resolvers.ts';

export function chanceProfileSchema<const Choices extends readonly (readonly [readonly string[], string])[]>(choices: Choices) {
    const bundles = choices.map(([labels]) => labels);
    return {profile: [[...new Set(bundles.flat())], selectExactLabelSetMap(choices), bundles]} as const;
}
