import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {TwoStepExtendedGeneratorSchema, twoStepGeneralLabels, twoStepOperationCompatibility, twoStepOperationLabels} from '../two-step-capabilities.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {operationNames, resolveTwoStepOperations} from '../helpers.ts';
import {letterEquationDomain} from './domain.ts';

const smallestOperandProfiles = [[Scope.SingleDigitSmallestOperand, 1], [Scope.TwoDigitSmallestOperand, 2]] as const;
const smallestOperandLabels = smallestOperandProfiles.map(([label]) => label);
const selectedSmallestDigits = selectExactLabelMap(smallestOperandProfiles);

const operationContexts = twoStepOperationLabels.flatMap((first, index) =>
    [[first], ...twoStepOperationLabels.slice(index + 1).map(second => [first, second])]);
const permitsRange = (labels: string[], range: Parameters<typeof letterEquationDomain>[1]): boolean => {
    const count = twoStepOperationLabels.filter(label => labels.includes(label)).length;
    if (!count) return true;
    if (count > 2) return false;
    const operations = resolveTwoStepOperations(labels);
    return operations !== 'unsupported'
        && letterEquationDomain([operationNames[operations[0]], operationNames[operations[1]]], range, selectedSmallestDigits(labels)).count > 0;
};
const profiles = canonicalRangeProfiles.filter(({range}) => [0, 5, 10, 20].includes(range.min)
    && operationContexts.some(context => permitsRange(context, range)));
const rangeChoices = profiles.map(({labels}) => labels);
const rangeLabels = [...new Set(rangeChoices.flat())];
const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && permitsRange(labels, range) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: rangeChoices,
    contextLabels: [...twoStepOperationLabels, ...smallestOperandLabels], resolvedContext: true});

const resolveSmallestOperandDigits = withLabelChoices(exactResolver((labels: string[]) => {
    const digits = selectedSmallestDigits(labels), range = resolveCanonicalRangeFromLabels(labels);
    return digits !== undefined && (!range || permitsRange(labels, range)) ? digits : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: smallestOperandProfiles.map(([label]) => [label]),
    contextLabels: [...twoStepOperationLabels, ...rangeLabels], resolvedContext: true});

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-word-problems-letter-equation',
    compatibility: [...twoStepOperationCompatibility,
        generatorLabelRule('letter-equation-canonical-band', [...twoStepOperationLabels, ...rangeLabels, ...smallestOperandLabels], selected => {
            const labels = [...twoStepOperationLabels, ...rangeLabels, ...smallestOperandLabels].filter(selected);
            return resolveCanonicalRangeFromLabels(labels) !== undefined && permitsRange(labels, resolveCanonicalRangeFromLabels(labels)!);
        })],
    generalLabels: [...twoStepGeneralLabels, Area.Equation, Scope.ThreeOperands]
};

export const ArithmeticWordProblemsLetterEquationGeneratorSchema = {
    operations: TwoStepExtendedGeneratorSchema.operations,
    range: [rangeLabels, resolveRange, rangeChoices],
    smallestOperandDigits: [smallestOperandLabels, resolveSmallestOperandDigits, smallestOperandProfiles.map(([label]) => [label])]
} as const;
export type ArithmeticWordProblemsLetterEquationGeneratorConfig = ConfigFromSchema<typeof ArithmeticWordProblemsLetterEquationGeneratorSchema>;
