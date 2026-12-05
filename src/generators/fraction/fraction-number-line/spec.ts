import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {fractionLineProfiles} from './profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-number-line',
    generalLabels: [Area.NumerationWithFractions, Scope.NumbersWithoutNegatives]
};

const choices = fractionLineProfiles.map(({labels, value, mass}) => [labels, value, mass] as const);
const resolver = selectWeightedLabelSetMap(choices, {restrictions: [
    // A unit-only or proper-only request describes the endpoint, even though every solution constructs a unit step.
    {whenAll: [Scope.UnitFractions], whenNone: [Scope.NonUnitFractions, Scope.ImproperFractions],
        alternatives: fractionLineProfiles.filter(p => p.value.kind === 'unit').map(p => p.labels)},
    {whenAll: [Scope.ProperFractions], whenNone: [Scope.ImproperFractions],
        alternatives: fractionLineProfiles.filter(p => p.value.kind !== 'improper').map(p => p.labels)},
    // A named denominator describes one written fraction. No pairwise fraction relation is requested by this task.
    {whenAll: [Scope.CommonDenominator], alternatives: []},
    {whenAll: [Scope.RelatedFractions], alternatives: []}
]});
export const FractionNumberLineGeneratorSchema = {
    numberProfile: [[...new Set(fractionLineProfiles.flatMap(profile => profile.labels))],
        resolver, fractionLineProfiles.map(profile => profile.labels)]
} as const;
export type FractionNumberLineGeneratorConfig = ConfigFromSchema<typeof FractionNumberLineGeneratorSchema>;
