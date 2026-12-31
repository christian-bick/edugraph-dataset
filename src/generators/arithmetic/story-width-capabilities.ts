import {Scope} from 'edugraph-ts';
import {resolveCanonicalRangeFromLabels} from '../../lib/canonical-range-labels.ts';
import type {CanonicalNumericRange} from '../../lib/canonical-numeric-range.ts';
import {capabilitySatisfies} from '../../lib/ontology.ts';
import {selectExactLabelMap} from '../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../types/schema.ts';
import {generatorLabelRule} from '../compatibility-rules.ts';
import {operationNames, resolveTwoStepOperations} from './helpers.ts';
import {TwoStepExtendedGeneratorSchema, twoStepOperationLabels} from './two-step-capabilities.ts';
import type {StoryOperations} from './story-operand-widths.ts';

const smallest = [[Scope.SingleDigitSmallestOperand, 1], [Scope.TwoDigitSmallestOperand, 2]] as const;
const smallestLabels = smallest.map(([label]) => label);
const selectSmallest = selectExactLabelMap(smallest);
const largest = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand,
    Scope.FourDigitLargestOperand, Scope.MultipleDigitLargestOperand];
const dividends = [Scope.SingleDigitDividend, Scope.TwoDigitDividend, Scope.ThreeDigitDividend,
    Scope.FourDigitDividend, Scope.MultipleDigitDividend];
const divisors = [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor, Scope.ThreeDigitDivisor];

/** Match widthKey's largest/dividends/divisors format. Each role lists the distinct
 * widths across the two steps, e.g. 3/23/1 means two- and three-digit dividends. */
export function storyWidthLabels(key: string) {
    const [max, dividend, divisor] = key.split('/');
    const labels = [largest[Number(max) - 1]!];
    if (dividend) labels.push(Scope.IntegerDividend, Scope.IntegerDivisor,
        ...[...dividend].map(width => dividends[Number(width) - 1]!),
        ...[...divisor].map(width => divisors[Number(width) - 1]!));
    return labels;
}

type WidthDomain = (operations: StoryOperations, range: CanonicalNumericRange, smallest: 1 | 2) => ReadonlyMap<string, unknown>;

/** Ranges, extrema and division roles must have a witness in the same mathematical domain.
 * The small finite lists are checked against the complete partitions in the domain proofs. */
export function storyCapabilities(id: string, rangeChoices: string[][], keys: string[], domain: WidthDomain) {
    const alternatives = keys.map(storyWidthLabels);
    const supported: string[] = [...new Set(alternatives.flat())];
    const rangeLabels = [...new Set(rangeChoices.flat())];
    const context = [...twoStepOperationLabels, ...rangeLabels, ...smallestLabels];
    const all = [...context, ...supported];
    const profiles = new Map(keys.map((key, index) => [key, alternatives[index]!]));
    function select(labels: string[], partial = false) {
        const range = resolveCanonicalRangeFromLabels(labels), operations = resolveTwoStepOperations(labels);
        const requested = supported.filter(label => labels.includes(label));
        if (operations === 'unsupported' || !range) {
            return keys.find(key => profiles.get(key)!.length === requested.length
                && profiles.get(key)!.every(label => labels.includes(label)));
        }
        const names: StoryOperations = [operationNames[operations[0]], operationNames[operations[1]]];
        const digits = selectSmallest(labels);
        for (const width of digits === undefined ? [1, 2] as const : [digits]) {
            for (const key of domain(names, range, width).keys()) {
                const claims = profiles.get(key)!;
                if (partial ? requested.every(label => claims.some(claim => capabilitySatisfies(claim, label)))
                    : claims.length === requested.length && claims.every(label => labels.includes(label))) return key;
            }
        }
        return undefined;
    }
    const permits = (labels: string[]) => !twoStepOperationLabels.some(label => labels.includes(label))
        || !rangeLabels.some(label => labels.includes(label)) || select(labels, true) !== undefined;
    const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
        const range = resolveCanonicalRangeFromLabels(labels);
        return range && permits(labels) ? range : undefined;
    }), {kind: 'alternatives', relation: 'capability', alternatives: rangeChoices,
        contextLabels: [...twoStepOperationLabels, ...smallestLabels, ...supported], resolvedContext: true});
    const resolveSmallest = withLabelChoices(exactResolver((labels: string[]) =>
        permits(labels) ? selectSmallest(labels) : undefined), {
        kind: 'alternatives', relation: 'capability', alternatives: smallestLabels.map(label => [label]),
        contextLabels: [...twoStepOperationLabels, ...rangeLabels, ...supported], resolvedContext: true});
    const resolveWidths = withLabelChoices(exactResolver((labels: string[]) => select(labels)), {
        kind: 'alternatives', relation: 'capability', alternatives, contextLabels: context, resolvedContext: true});
    return {
        rule: generatorLabelRule(id, all, selected => select(all.filter(selected)) !== undefined),
        schema: {
            operations: TwoStepExtendedGeneratorSchema.operations,
            range: [rangeLabels, resolveRange, rangeChoices],
            smallestOperandDigits: [smallestLabels, resolveSmallest, smallestLabels.map(label => [label])],
            operandWidths: [supported, resolveWidths, alternatives]
        } as const
    };
}
