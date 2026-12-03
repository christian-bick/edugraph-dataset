import {Area, Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {arithmeticOperations, operationNames} from '../helpers.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {hasCanonicalEstimationProfile} from './canonical-domain.ts';
import {estimationSupportedWidths, hasEstimationRangeSupport} from './profile-support.ts';

const widthLabels = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand, Scope.ThreeDigitSmallestOperand];
const widthFromLabels = (labels: string[]) => {
    const present = widthLabels.filter(label => labels.includes(label));
    return present.length === 1 ? widthLabels.indexOf(present[0]!) + 1 : undefined;
};
const zeros = [Scope.NumbersWithZero, Scope.NumbersWithoutZero];
const contextLabels = [...arithmeticOperations, ...zeros, ...widthLabels];
const profiles = canonicalRangeProfiles.filter(({range}) => hasEstimationRangeSupport(range));
const rangeChoices = profiles.map(({labels}) => labels);
const rangeLabels = [...new Set(rangeChoices.flat())];
const admits = (labels: string[]): boolean => {
    const requested = [...contextLabels, ...rangeLabels].filter(label => labels.includes(label));
    return profiles.some(profile => arithmeticOperations.some(operation => zeros.some((zeroLabel, index) =>
        estimationSupportedWidths(operationNames[operation], index === 0, profile.range)?.some(width =>
            requested.every(label => label === operation || label === zeroLabel
                || label === widthLabels[width - 1] || profile.labels.includes(label))))));
};
const resolveOperation = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = arithmeticOperations.filter(label => labels.includes(label));
    return selected.length === 1 && admits(labels) ? selected[0] : undefined;
}), {kind: 'alternatives', alternatives: arithmeticOperations.map(label => [label]), contextLabels: [...zeros, ...widthLabels, ...rangeLabels]});
const resolveZero = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = zeros.filter(label => labels.includes(label));
    return selected.length === 1 && admits(labels) ? selected[0] === Scope.NumbersWithZero : undefined;
}), {kind: 'alternatives', alternatives: zeros.map(label => [label]), contextLabels: [...arithmeticOperations, ...widthLabels, ...rangeLabels], resolvedContext: true});
const permitsRange = (labels: string[]): boolean => {
    if (!contextLabels.some(label => labels.includes(label))) return true;
    const selectedOperations = arithmeticOperations.filter(label => labels.includes(label));
    const selectedZeros = zeros.filter(label => labels.includes(label));
    const range = resolveCanonicalRangeFromLabels(labels);
    if (selectedOperations.length !== 1 || selectedZeros.length !== 1 || !range) return false;
    const operation = operationNames[selectedOperations[0]!], zero = selectedZeros[0] === Scope.NumbersWithZero;
    const width = widthFromLabels(labels);
    const supported = estimationSupportedWidths(operation, zero, range);
    if (supported === undefined) return hasCanonicalEstimationProfile(operation, zero, range, width);
    return width === undefined ? supported.length > 0 : supported.includes(width);
};
const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && permitsRange(labels) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: rangeChoices, contextLabels, resolvedContext: true});

const resolveWidth = withLabelChoices(exactResolver((labels: string[]) => {
    const width = widthFromLabels(labels);
    return width !== undefined && admits(labels) ? width : undefined;
}), {kind: 'alternatives', alternatives: widthLabels.map(label => [label]),
    contextLabels: [...arithmeticOperations, ...zeros, ...rangeLabels], resolvedContext: true});

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-estimation',
    compatibility: [generatorLabelRule('estimation-canonical-domain', [...contextLabels, ...rangeLabels], selected => {
        const labels = [...contextLabels, ...rangeLabels].filter(selected);
        return resolveCanonicalRangeFromLabels(labels) !== undefined && widthFromLabels(labels) !== undefined && permitsRange(labels);
    })],
    generalLabels: [Area.IntegerRounding, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.TwoOperands]
};

export const ArithmeticEstimationGeneratorSchema = {
    operation: [arithmeticOperations, resolveOperation, arithmeticOperations.map(label => [label])],
    zeroPresence: [zeros, resolveZero, zeros.map(label => [label])],
    range: [rangeLabels, resolveRange, rangeChoices],
    smallestOperandDigits: [widthLabels, resolveWidth, widthLabels.map(label => [label])]
} as const;

export type ArithmeticEstimationGeneratorConfig = ConfigFromSchema<typeof ArithmeticEstimationGeneratorSchema>;
