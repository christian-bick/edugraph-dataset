import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {withLabelChoices, type ConfigFromSchema} from '../../../types/schema.ts';
import {fractionalRateProfiles, unitRateIntegerProfiles} from './numeric-domain.ts';

export const spec: GeneratorSpec = {
    generatorId: 'unit-rate-relations',
    generalLabels: [
        Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation,
        Area.RatioEquivalence, Area.Division, Area.ProportionalScaling,
        Scope.RationalNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands
    ]
};
const rangeChoices = unitRateIntegerProfiles.map(profile => profile.labels);
const profileChoices = [...rangeChoices, ...fractionalRateProfiles.map(profile => profile.labels)];
export const UnitRateRelationsGeneratorSchema = {
    range: [[...new Set(profileChoices.flat())], withLabelChoices(selectExactLabelSetMap([
        ...unitRateIntegerProfiles.map(profile => [profile.labels, profile.range] as const),
        ...fractionalRateProfiles.map(profile => [profile.labels, profile.upper] as const)
    ] as const), {
        kind: 'alternatives', alternatives: profileChoices, relation: 'capability',
        weights: [...rangeChoices.map(() => 1), ...fractionalRateProfiles.map(profile => profile.pairs.length / 49)],
        // The extra profile asks for a per-one equivalent ratio, beyond applying fraction division in isolation.
        restrictions: [{whenNone: [Area.RatioEquivalence], alternatives: rangeChoices, relation: 'capability'}]
    }), rangeChoices]
} as const;
export type UnitRateRelationsGeneratorConfig = ConfigFromSchema<typeof UnitRateRelationsGeneratorSchema>;
