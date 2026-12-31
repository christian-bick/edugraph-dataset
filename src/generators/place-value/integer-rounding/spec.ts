import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {places, zeros, roundingLabels, rangeChoices, rangeLabels, resolvePlace, resolveZero,
    resolveRange, supportedRange} from './profiles.ts';

export const spec: GeneratorSpec<typeof IntegerRoundingGeneratorSchema> = {
    generatorId: 'integer-rounding',
    compatibility: [generatorLabelRule('rounding-canonical-endpoint-distance', roundingLabels, selected =>
        supportedRange(roundingLabels.filter(selected)) !== undefined)],
    generalLabels: [Area.IntegerRounding, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives]
};

export const IntegerRoundingGeneratorSchema = {
    roundingMagnitude: [places, resolvePlace, places.map(label => [label])],
    zeroEndpoint: [zeros, resolveZero, zeros.map(label => [label])],
    range: [rangeLabels, resolveRange, rangeChoices]
} as const;

export type IntegerRoundingGeneratorConfig = ConfigFromSchema<typeof IntegerRoundingGeneratorSchema>;
