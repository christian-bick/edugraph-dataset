import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {standardDivisionProfileCount} from './domain.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';

const divisors = [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor, Scope.ThreeDigitDivisor];
const dividends = [Scope.TwoDigitDividend, Scope.ThreeDigitDividend, Scope.FourDigitDividend, Scope.MultipleDigitDividend];
const smallest = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand, Scope.ThreeDigitSmallestOperand];
const largest = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand,
    Scope.FourDigitLargestOperand, Scope.MultipleDigitLargestOperand];
// Unlike a partial-quotient decomposition, a standard division can have a zero
// quotient and a divisor with more digits than its dividend.
const widths = divisors.flatMap((divisor, i) => dividends.map((dividend, j) => ({
    labels: [divisor, dividend, smallest[Math.min(i, j + 1)]!, largest[Math.max(i, j + 1)]!],
    value: {divisorDigits: i + 1, dividendDigits: j + 2}
})));
const widthChoices = widths.map(({labels}) => labels);
const widthLabels = [...new Set(widthChoices.flat())];
const zeros = [Scope.NumbersWithZero, Scope.NumbersWithoutZero];
const contextLabels = [...widthLabels, ...zeros];
const ranges = canonicalRangeProfiles.filter(({range}) => range.max >= 10 && range.max <= 100000
    && (range.min === 0 || range.min === 5 && range.max >= 100));
const rangeChoices = ranges.map(({labels}) => labels);
const rangeLabels = [...new Set(rangeChoices.flat())];

function selectedWidths(labels: string[]) {
    const requested = widthLabels.filter(label => labels.includes(label));
    return widths.find(choice => choice.labels.every(label => labels.includes(label))
        && requested.every(label => choice.labels.some(claim => capabilitySatisfies(claim, label))))?.value;
}

// Earlier providers consider later range requests, so direct resolution cannot select an empty branch.
const admitsRequest = (labels: string[]): boolean => {
    const requested = rangeLabels.filter(label => labels.includes(label));
    const selected = zeros.filter(label => labels.includes(label));
    const width = selectedWidths(labels);
    if (!width) return !widthLabels.some(label => labels.includes(label));
    return ranges.some(profile => requested.every(label => profile.labels.includes(label))
        && zeros.some((zeroLabel, zeroIndex) => selected.every(label => label === zeroLabel)
            && standardDivisionProfileCount(width.divisorDigits, zeroIndex === 0, profile.range, width.dividendDigits) > 0));
};
const resolveWidths = withLabelChoices(exactResolver((labels: string[]) =>
    admitsRequest(labels) ? selectedWidths(labels) : undefined), {
    kind: 'alternatives', relation: 'capability', alternatives: widthChoices, contextLabels: [...rangeLabels, ...zeros]
});
const resolveZeroOccurrence = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = zeros.filter(label => labels.includes(label));
    return selected.length === 1 && admitsRequest(labels) ? selected[0] === Scope.NumbersWithZero : undefined;
}), {kind: 'alternatives', alternatives: zeros.map(label => [label]),
    contextLabels: [...rangeLabels, ...widthLabels], resolvedContext: true});
const permitsRange = (labels: string[]): boolean => {
    if (!contextLabels.some(label => labels.includes(label))) return true;
    const width = selectedWidths(labels);
    const selectedZeros = zeros.filter(label => labels.includes(label));
    const range = resolveCanonicalRangeFromLabels(labels);
    return width !== undefined && selectedZeros.length === 1 && range !== undefined
        && standardDivisionProfileCount(width.divisorDigits, selectedZeros[0] === Scope.NumbersWithZero,
            range, width.dividendDigits) > 0;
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
    generalLabels: [Area.DivisionStandardAlgorithm, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoOperands]
};

export const StandardAlgorithmDivisionGeneratorSchema = {
    operandWidths: [widthLabels, resolveWidths, widthChoices],
    requireZero: [zeros, resolveZeroOccurrence, zeros.map(label => [label])],
    range: [rangeLabels, resolveRange, rangeChoices]
} as const;

export type StandardAlgorithmDivisionGeneratorConfig = ConfigFromSchema<typeof StandardAlgorithmDivisionGeneratorSchema>;
