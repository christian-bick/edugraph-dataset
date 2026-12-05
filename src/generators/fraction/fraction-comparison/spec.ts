import {Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {comparisonProfiles as profiles} from './profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-comparison',
    generalLabels: [Scope.SingleFrameOfReference, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};

export const FractionComparisonGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(profile => profile.labels))],
        selectWeightedLabelSetMap(profiles.map(({labels, value, mass}) => [labels, value, mass] as const), {
            restrictions: [
                {whenAll: [Scope.CommonDenominator], alternatives: profiles.filter(profile => profile.family === 'common-denominator').map(profile => profile.labels)},
                {whenAll: [Scope.RelatedFractions], alternatives: profiles.filter(profile => profile.family !== 'benchmark').map(profile => profile.labels)},
                {whenAll: [Scope.NumbersSmaller5, Scope.NumbersSmaller10], alternatives: []}
            ]
        }), profiles.map(profile => profile.labels)]
} as const;

export type FractionComparisonGeneratorConfig = ConfigFromSchema<typeof FractionComparisonGeneratorSchema>;
