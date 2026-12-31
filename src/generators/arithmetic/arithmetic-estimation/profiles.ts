import {Area, Scope} from 'edugraph-ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {arithmeticOperations, operationNames} from '../helpers.ts';
import {derivedWidths} from '../derived-operand-widths.ts';
import {estimationWidthPairs, hasEstimationRangeSupport} from './profile-support.ts';

export const widthLabels = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand, Scope.ThreeDigitSmallestOperand];
const widthFromLabels = (labels: string[]) => {
    const present = widthLabels.filter(label => labels.includes(label));
    return present.length === 1 ? widthLabels.indexOf(present[0]!) + 1 : undefined;
};
export const zeros = [Scope.NumbersWithZero, Scope.NumbersWithoutZero];
const contextLabels = [...arithmeticOperations, ...zeros, ...widthLabels];
const profiles = canonicalRangeProfiles.filter(({range}) => hasEstimationRangeSupport(range));
export const rangeChoices = profiles.map(({labels}) => labels);
export const rangeLabels = [...new Set(rangeChoices.flat())];

export const widths = derivedWidths(4, [[2, 1], [2, 2], [3, 2]], [...contextLabels, ...rangeLabels], (labels, largest, divisor) => {
    const operation = arithmeticOperations.find(label => labels.includes(label));
    const range = resolveCanonicalRangeFromLabels(labels), smallest = widthFromLabels(labels);
    return !!operation && !!range && (operation === Area.Division ? divisor === smallest : !divisor)
        && !!estimationWidthPairs(operationNames[operation], labels.includes(Scope.NumbersWithZero), range)
            ?.some(([min, max]) => min === smallest && max === largest);
});

export const allLabels = [...contextLabels, ...rangeLabels, ...widths.supported];
// Each witness covers a complete operation, zero choice, range and operand widths.
export const witnesses = profiles.flatMap(profile => arithmeticOperations.flatMap(operation => zeros.flatMap((zeroLabel, index) =>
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

export const resolveOperation = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = arithmeticOperations.filter(label => labels.includes(label));
    return selected.length === 1 && admits(labels) ? selected[0] : undefined;
}), {kind: 'alternatives', alternatives: arithmeticOperations.map(label => [label]),
    contextLabels: [...zeros, ...widthLabels, ...rangeLabels, ...widths.supported]});

export const resolveZero = withLabelChoices(exactResolver((labels: string[]) => {
    const selected = zeros.filter(label => labels.includes(label));
    return selected.length === 1 && admits(labels) ? selected[0] === Scope.NumbersWithZero : undefined;
}), {kind: 'alternatives', alternatives: zeros.map(label => [label]),
    contextLabels: [...arithmeticOperations, ...widthLabels, ...rangeLabels, ...widths.supported], resolvedContext: true});

export const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && admits(labels, true) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: rangeChoices,
    contextLabels: [...contextLabels, ...widths.supported], resolvedContext: true});

export const resolveWidth = withLabelChoices(exactResolver((labels: string[]) => {
    const width = widthFromLabels(labels);
    return width !== undefined && admits(labels, rangeLabels.some(label => labels.includes(label))) ? width : undefined;
}), {kind: 'alternatives', alternatives: widthLabels.map(label => [label]),
    contextLabels: [...arithmeticOperations, ...zeros, ...rangeLabels, ...widths.supported], resolvedContext: true});
