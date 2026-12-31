import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {positiveLowerLabels, roundingRangeChoices, roundingRangeLabels, roundingZeroLabels,
    resolveRoundingRange, resolveRoundingZero, zeroEndpointLabels} from './range-profile.ts';

export const spec: GeneratorSpec = {
    generatorId: 'decimal-rounding',
    compatibility: [generatorLabelRule('rounding-endpoint-range', [...roundingRangeLabels, ...roundingZeroLabels], selected =>
        !selected(Scope.NumbersWithZero) || !positiveLowerLabels.some(selected) && zeroEndpointLabels.some(selected))],
    generalLabels: [
        Area.DecimalRounding,
        Scope.DecimalNumbers,
        Scope.Base10,
        Scope.NumbersWithoutNegatives
    ]
};

export const DecimalRoundingGeneratorSchema = {
    requireZeroEndpoint: [
        roundingZeroLabels, resolveRoundingZero, roundingZeroLabels.map(label => [label])
    ],
    range: [roundingRangeLabels, resolveRoundingRange, roundingRangeChoices]
} as const;

export type DecimalRoundingGeneratorConfig = ConfigFromSchema<typeof DecimalRoundingGeneratorSchema>;
