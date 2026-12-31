import {Area, Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {arithmeticOperations, operationNames} from '../helpers.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {derivedWidths} from '../derived-operand-widths.ts';
import {estimationWidthPairs, hasEstimationRangeSupport} from './profile-support.ts';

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
const widths = derivedWidths(4, [[2, 1], [2, 2], [3, 2]], [...contextLabels, ...rangeLabels], (labels, largest, divisor) => {
    const operation = arithmeticOperations.find(label => labels.includes(label));
    const range = resolveCanonicalRangeFromLabels(labels), smallest = widthFromLabels(labels);
    return !!operation && !!range && (operation === Area.Division ? divisor === smallest : !divisor)
        && !!estimationWidthPairs(operationNames[operation], labels.includes(Scope.NumbersWithZero), range)
            ?.some(([min, max]) => min === smallest && max === largest);
});
const allLabels = [...contextLabels, ...rangeLabels, ...widths.supported];
const witnesses = profiles.flatMap(profile => arithmeticOperations.flatMap(operation => zeros.flatMap((zeroLabel, index) =>
    (estimationWidthPairs(operationNames[operation], index === 0, profile.range) ?? []).map(([min, max]) => {
        const claims = [operation, zeroLabel, widthLabels[min - 1]!, ...profile.labels];
        const extra = widths.field[2].find(choice => widths.select([...claims, ...choice]) === max)!;
        return new Set([...claims, ...extra]);
    }))));
const admits = (labels: string[], exactRange = false): boolean => {
    const requested = allLabels.filter(label => labels.includes(label));
    return witnesses.some(witness => requested.every(label => witness.has(label))
        && (!exactRange || rangeLabels.every(label => witness.has(label) === labels.includes(label))));
};
const resolveOperation = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = arithmeticOperations.filter(label => labels.includes(label));
    return selected.length === 1 && admits(labels) ? selected[0] : undefined;
}), {kind: 'alternatives', alternatives: arithmeticOperations.map(label => [label]),
    contextLabels: [...zeros, ...widthLabels, ...rangeLabels, ...widths.supported]});
const resolveZero = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = zeros.filter(label => labels.includes(label));
    return selected.length === 1 && admits(labels) ? selected[0] === Scope.NumbersWithZero : undefined;
}), {kind: 'alternatives', alternatives: zeros.map(label => [label]),
    contextLabels: [...arithmeticOperations, ...widthLabels, ...rangeLabels, ...widths.supported], resolvedContext: true});
const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && admits(labels, true) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: rangeChoices,
    contextLabels: [...contextLabels, ...widths.supported], resolvedContext: true});

const resolveWidth = withLabelChoices(exactResolver((labels: string[]) => {
    const width = widthFromLabels(labels);
    return width !== undefined && admits(labels, rangeLabels.some(label => labels.includes(label))) ? width : undefined;
}), {kind: 'alternatives', alternatives: widthLabels.map(label => [label]),
    contextLabels: [...arithmeticOperations, ...zeros, ...rangeLabels, ...widths.supported], resolvedContext: true});

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-estimation',
    compatibility: [generatorLabelRule('estimation-canonical-domain', allLabels, selected => {
        const labels = allLabels.filter(selected);
        return witnesses.some(witness => witness.size === labels.length && labels.every(label => witness.has(label)));
    })],
    generalLabels: [Area.IntegerRounding, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.TwoOperands]
};

export const ArithmeticEstimationGeneratorSchema = {
    operation: [arithmeticOperations, resolveOperation, arithmeticOperations.map(label => [label])],
    zeroPresence: [zeros, resolveZero, zeros.map(label => [label])],
    range: [rangeLabels, resolveRange, rangeChoices],
    smallestOperandDigits: [widthLabels, resolveWidth, widthLabels.map(label => [label])],
    largestOperandDigits: widths.field
} as const;

export type ArithmeticEstimationGeneratorConfig = ConfigFromSchema<typeof ArithmeticEstimationGeneratorSchema>;
