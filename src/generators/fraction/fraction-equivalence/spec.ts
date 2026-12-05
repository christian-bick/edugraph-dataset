import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {equivalentNumberProfiles as profiles} from './profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-equivalence',
    generalLabels: [Area.FractionEquivalence, Scope.Equal, Scope.EqualShares, Scope.NumbersWithoutNegatives]
};

export const FractionEquivalenceGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(profile => profile.labels))],
        selectWeightedLabelSetMap(profiles.map(({labels, value, weight}) => [labels, value, weight] as const), {
            restrictions: [
                {whenAll: [Scope.CommonDenominator], alternatives: profiles.filter(profile => profile.commonDenominator).map(profile => profile.labels)},
                {whenAll: [Scope.RelatedFractions], alternatives: profiles.filter(profile => profile.related).map(profile => profile.labels)}
            ]
        }), profiles.map(profile => profile.labels)],
    usesProportionalScaling: [[Area.ProportionalScaling], hasLabel(Area.ProportionalScaling)]
} as const;

export type FractionEquivalenceGeneratorConfig = ConfigFromSchema<typeof FractionEquivalenceGeneratorSchema>;
