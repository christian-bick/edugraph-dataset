import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const methods = [[Area.OrderedSelectionWithoutRepetition,'podium'],[Area.PermutationCounting,'lineup'],[Area.BinomialCoefficient,'committee']] as const;
const profiles = methods.flatMap(([label,method]) => [[[label],method],[[label,Area.ClassicalProbability],method]] as const);
const choices = profiles.map(([labels]) => labels), claims = [...new Set(choices.flat())];
// A direct resolver call may present both full permutation and its ordered-selection ancestor.
const inclusiveProfiles = [...profiles,[[Area.OrderedSelectionWithoutRepetition,Area.PermutationCounting],'lineup'],
    [[Area.OrderedSelectionWithoutRepetition,Area.PermutationCounting,Area.ClassicalProbability],'lineup']] as const;
export const spec: GeneratorSpec = {
    generatorId:'combinatorial-event-selections', generalLabels:[],
    compatibility:[{id:'preserve-combinatorial-counting-model',
        dependencies:claims.flatMap(label => [{scope:'target' as const,label},{scope:'generator' as const,label}]),
        predicate:context => claims.every(label => context.exact('target',label) === context.exact('generator',label))}]
};
export const CombinatorialEventSelectionsGeneratorSchema = {
    method:[claims,selectExactLabelSetMap(inclusiveProfiles),choices]
} as const;
export type CombinatorialEventSelectionsGeneratorConfig = ConfigFromSchema<typeof CombinatorialEventSelectionsGeneratorSchema>;
