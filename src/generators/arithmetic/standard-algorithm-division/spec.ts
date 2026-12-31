import {Area, Scope} from 'edugraph-ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {
    contextLabels, permitsRange, rangeChoices, rangeLabels, resolveRange, resolveWidths,
    resolveZeroOccurrence, widthChoices, widthLabels, zeros
} from './profiles.ts';

const bandLabels = [...contextLabels, ...rangeLabels];

export const spec: GeneratorSpec = {
    generatorId: 'standard-algorithm-division',
    compatibility: [generatorLabelRule('standard-division-canonical-band', bandLabels, selected => {
        const labels = bandLabels.filter(selected);
        return resolveCanonicalRangeFromLabels(labels) !== undefined && permitsRange(labels);
    })],
    generalLabels: [Area.DivisionStandardAlgorithm, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoOperands]
};

export const StandardAlgorithmDivisionGeneratorSchema = {
    operandWidths: [widthLabels, resolveWidths, widthChoices],
    requireZero: [zeros, resolveZeroOccurrence, zeros.map(label => [label])],
    range: [rangeLabels, resolveRange, rangeChoices]
} as const;

export type StandardAlgorithmDivisionGeneratorConfig = ConfigFromSchema<typeof StandardAlgorithmDivisionGeneratorSchema>;
