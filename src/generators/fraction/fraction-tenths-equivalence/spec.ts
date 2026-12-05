import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {tenthsProfiles} from './profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-tenths-equivalence',
    generalLabels: [Area.FractionEquivalence, Area.Multiplication, Scope.Equal, Scope.EqualShares,
        Scope.NumbersWithoutNegatives, Scope.NumbersSmaller100, Scope.TwoOperands]
};
export const FractionTenthsEquivalenceGeneratorSchema = {
    fractionMagnitude: [[...new Set(tenthsProfiles.flatMap(profile => profile.labels))],
        selectWeightedLabelSetMap(tenthsProfiles.map(({labels, magnitude, mass}) => [labels, magnitude, mass] as const), {
            restrictions: [
                // The required operation scales integer terms. It has no pair of fractional operands.
                {whenAll: [Scope.CommonDenominator], alternatives: []},
                {whenAll: [Scope.RelatedFractions], alternatives: []},
                {whenAll: [Scope.ProperFractions, Scope.ImproperFractions], alternatives: []},
                // Equating two written fractions does not ask for a whole number expressed as a fraction.
                {whenAll: [Area.FractionEquivalence, Scope.ImproperFractions, Scope.IntegerNumbers],
                    whenNone: [Area.Multiplication, Area.ProportionalScaling, Scope.EqualShares, Scope.TenthFractions], alternatives: []}
            ]
        }), tenthsProfiles.map(profile => profile.labels)]
} as const;
export type FractionTenthsEquivalenceGeneratorConfig = ConfigFromSchema<typeof FractionTenthsEquivalenceGeneratorSchema>;
