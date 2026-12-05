import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {decimalNotationProfiles as profiles} from './range-profile.ts';

export const spec: GeneratorSpec = {
    generatorId: 'decimal-notation',
    generalLabels: [Area.DecimalNotation, Scope.NumbersWithoutNegatives]
};

export const DecimalNotationGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(([labels]) => labels))],
        selectWeightedLabelSetMap(profiles, {
            restrictions: [
                {whenAll: [Scope.CommonDenominator], alternatives: []},
                {whenAll: [Scope.RelatedFractions], alternatives: []}
            ]
        }), profiles.map(([labels]) => labels)]
} as const;

export type DecimalNotationGeneratorConfig = ConfigFromSchema<typeof DecimalNotationGeneratorSchema>;
