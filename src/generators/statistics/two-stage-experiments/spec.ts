import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'two-stage-experiments',
    generalLabels: []
};
const profiles = [
    [[Area.ProbabilityEvent, Area.MultiplicationProbabilityRule, Area.AdditionProbabilityRule, Scope.FixedLengthJointTrial], 'joint'],
    [[Area.ProbabilityEvent, Area.FrequencyDistribution, Area.RelativeFrequency, Scope.FixedLengthJointTrial], 'joint'],
    [[Area.ConditionalProbability], 'conditioning'],
    [[Area.ConditionalProbability, Area.TotalProbabilityTheorem, Area.BayesTheorem, Scope.FixedLengthJointTrial], 'reverse']
] as const;
const alternatives = profiles.map(([labels]) => labels);
export const TwoStageExperimentsGeneratorSchema = {
    relation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type TwoStageExperimentsGeneratorConfig = ConfigFromSchema<typeof TwoStageExperimentsGeneratorSchema>;
