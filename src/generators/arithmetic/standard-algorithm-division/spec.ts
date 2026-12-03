import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {standardDivisionProfileCount} from './domain.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';

const widths = [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor, Scope.ThreeDigitDivisor];
const zeros = [Scope.NumbersWithZero, Scope.NumbersWithoutZero];
const contextLabels = [...widths, ...zeros];
// Reviewed nonempty bands for a multiple-digit dividend and all quotient steps.
const ranges = canonicalRangeProfiles.filter(({range}) => range.max >= 10 && range.max <= 100000
    && (range.min === 0 || range.min === 5 && range.max >= 100));
const rangeChoices = ranges.map(({labels}) => labels);
const rangeLabels = [...new Set(rangeChoices.flat())];
// Earlier providers consider later range requests, so direct resolution cannot select an empty branch.
const admitsRequest = (labels: string[]): boolean => {
    const requested = [...rangeLabels, ...contextLabels].filter(label => labels.includes(label));
    return ranges.some(profile => widths.some((width, index) => zeros.some((zeroLabel, zeroIndex) =>
        requested.every(label => label === width || label === zeroLabel || profile.labels.includes(label))
        && standardDivisionProfileCount(index + 1, zeroIndex === 0, profile.range) > 0)));
};
const resolveDivisorDigits = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = widths.filter(label => labels.includes(label));
    return selected.length === 1 && admitsRequest(labels) ? widths.indexOf(selected[0]!) + 1 : undefined;
}), {kind: 'alternatives', alternatives: widths.map(label => [label]), contextLabels: [...rangeLabels, ...zeros]});
const resolveZeroOccurrence = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = zeros.filter(label => labels.includes(label));
    return selected.length === 1 && admitsRequest(labels) ? selected[0] === Scope.NumbersWithZero : undefined;
}), {kind: 'alternatives', alternatives: zeros.map(label => [label]),
    contextLabels: [...rangeLabels, ...widths], resolvedContext: true});
const permitsRange = (labels: string[]): boolean => {
    if (!contextLabels.some(label => labels.includes(label))) return true;
    const selectedWidths = widths.filter(label => labels.includes(label));
    const selectedZeros = zeros.filter(label => labels.includes(label));
    const range = resolveCanonicalRangeFromLabels(labels);
    return selectedWidths.length === 1 && selectedZeros.length === 1 && range !== undefined
        && standardDivisionProfileCount(widths.indexOf(selectedWidths[0]!) + 1,
            selectedZeros[0] === Scope.NumbersWithZero, range) > 0;
};
const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && permitsRange(labels) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: rangeChoices,
    contextLabels, resolvedContext: true});

export const spec: GeneratorSpec = {
    generatorId: 'standard-algorithm-division',
    compatibility: [generatorLabelRule('standard-division-canonical-band', [...contextLabels, ...rangeLabels], selected => {
        const labels = [...contextLabels, ...rangeLabels].filter(selected);
        return resolveCanonicalRangeFromLabels(labels) !== undefined && permitsRange(labels);
    })],
    generalLabels: [
        Area.DivisionStandardAlgorithm,
        Scope.IntegerNumbers,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.MultipleDigitDividend,
        Scope.TwoOperands
    ]
};

export const StandardAlgorithmDivisionGeneratorSchema = {
    divisorDigits: [widths, resolveDivisorDigits, widths.map(label => [label])],
    requireZero: [zeros, resolveZeroOccurrence, zeros.map(label => [label])],
    range: [rangeLabels, resolveRange, rangeChoices]
} as const;

export type StandardAlgorithmDivisionGeneratorConfig = ConfigFromSchema<typeof StandardAlgorithmDivisionGeneratorSchema>;
