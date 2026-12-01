import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {TwoStepExtendedGeneratorSchema, twoStepGeneralLabels, twoStepOperationCompatibility} from '../two-step-capabilities.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {roundingDomain, roundingOperationProfiles, roundingOperationsForLabels, roundingRangeForLabels,
    roundingRangeLabels, roundingRangeProfiles} from './domain.ts';

const smallestOperandProfiles = [[Scope.SingleDigitSmallestOperand, 1], [Scope.TwoDigitSmallestOperand, 2]] as const;
const smallestOperandLabels = smallestOperandProfiles.map(([label]) => label);
const selectedSmallestDigits = selectExactLabelMap(smallestOperandProfiles);
const operationLabels = [...new Set(roundingOperationProfiles.flatMap(p => [...p.labels]))];
const choices = roundingRangeProfiles.map(p => p.labels);
const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = roundingRangeForLabels(labels), operations = roundingOperationsForLabels(labels);
    return range && (!operations || roundingDomain(operations, range, selectedSmallestDigits(labels)).weight > 0) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: choices, contextLabels: [...operationLabels, ...smallestOperandLabels], resolvedContext: true});

const resolveSmallestOperandDigits = withLabelChoices(exactResolver((labels: string[]) => {
    const digits = selectedSmallestDigits(labels), range = roundingRangeForLabels(labels), operations = roundingOperationsForLabels(labels);
    return digits !== undefined && (!range || !operations || roundingDomain(operations, range, digits).weight > 0) ? digits : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: smallestOperandProfiles.map(([label]) => [label]),
    contextLabels: [...operationLabels, ...roundingRangeLabels], resolvedContext: true});

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-word-problems-rounding',
    compatibility: [...twoStepOperationCompatibility, generatorLabelRule('rounding-story-canonical-domain', [...operationLabels, ...roundingRangeLabels, ...smallestOperandLabels], selected => {
        const labels = [...operationLabels, ...roundingRangeLabels, ...smallestOperandLabels].filter(selected);
        const operations = roundingOperationsForLabels(labels), range = roundingRangeForLabels(labels);
        return !!operations && !!range && roundingDomain(operations, range, selectedSmallestDigits(labels)).weight > 0;
    })],
    generalLabels: [...twoStepGeneralLabels, Area.IntegerRounding, Scope.ThreeOperands]
};

export const ArithmeticWordProblemsRoundingGeneratorSchema = {
    operations: TwoStepExtendedGeneratorSchema.operations,
    range: [roundingRangeLabels, resolveRange, choices],
    smallestOperandDigits: [smallestOperandLabels, resolveSmallestOperandDigits, smallestOperandProfiles.map(([label]) => [label])]
} as const;
export type ArithmeticWordProblemsRoundingGeneratorConfig = ConfigFromSchema<typeof ArithmeticWordProblemsRoundingGeneratorSchema>;
