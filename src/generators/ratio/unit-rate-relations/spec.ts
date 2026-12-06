import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {withLabelChoices, type ConfigFromSchema} from '../../../types/schema.ts';
import {unitRateRangeProfiles} from './numeric-domain.ts';

export const spec: GeneratorSpec = {
    generatorId: 'unit-rate-relations',
    generalLabels: [
        Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation,
        Area.RatioEquivalence, Area.Division, Area.ProportionalScaling,
        Scope.RationalNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands
    ]
};
const rangeChoices = unitRateRangeProfiles.map(profile => profile.labels);
const fractionalOperands = [Scope.FractionDividend, Scope.FractionDivisor];
const profileChoices = [...rangeChoices, fractionalOperands];
export const UnitRateRelationsGeneratorSchema = {
    range: [[...new Set(profileChoices.flat())], withLabelChoices(selectExactLabelSetMap([
        ...unitRateRangeProfiles.map(profile => [profile.labels, profile.range] as const),
        [fractionalOperands, 'fractional-operands']
    ] as const), {
        kind: 'alternatives', alternatives: profileChoices, relation: 'capability',
        // The extra profile asks for a per-one equivalent ratio, beyond applying fraction division in isolation.
        restrictions: [{whenNone: [Area.RatioEquivalence], alternatives: rangeChoices, relation: 'capability'}]
    }), rangeChoices]
} as const;
export type UnitRateRelationsGeneratorConfig = ConfigFromSchema<typeof UnitRateRelationsGeneratorSchema>;
