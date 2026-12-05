import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {expandedNumberProfiles} from './range-profile.ts';

export const spec: GeneratorSpec = {
    generatorId: 'decimal-place-value-expanded',
    generalLabels: [
        Area.PlaceValue,
        Area.Sum,
        Scope.ThousandthDecimals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero
    ]
};

const choices = expandedNumberProfiles.map(({labels, value, mass}) => [labels, value, mass] as const);
const resolver = selectWeightedLabelSetMap(choices, {restrictions: [
    {whenAll: [Scope.CommonDenominator], alternatives: []},
    {whenAll: [Scope.RelatedFractions], alternatives: []}
]});
export const DecimalPlaceValueExpandedGeneratorSchema = {
    numberProfile: [[...new Set(expandedNumberProfiles.flatMap(profile => profile.labels))],
        resolver, expandedNumberProfiles.map(profile => profile.labels)]
} as const;

export type DecimalPlaceValueExpandedGeneratorConfig = ConfigFromSchema<
    typeof DecimalPlaceValueExpandedGeneratorSchema
>;
