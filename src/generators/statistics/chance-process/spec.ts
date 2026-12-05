import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const chanceProfiles = [
    [[Area.ProbabilityModel], 'interpret-likelihood'],
    [[Area.ProbabilityModel, Area.NumericOrder], 'order-likelihood'],
    [[Area.RandomExperiment, Area.RelativeFrequency, Area.ParameterEstimation], 'estimate-observed'],
    [[Area.RandomExperiment, Area.RelativeFrequency, Area.SamplingSimulation, Area.MonteCarloEstimation], 'estimate-simulated'],
    [[Area.ProbabilityModel, Area.RelativeFrequency], 'model-and-frequencies'],
    [[Area.DiscreteUniformDistribution, Area.SampleSpace], 'construct-uniform-model'],
    [[Area.DiscreteUniformDistribution, Area.ClassicalProbability], 'uniform-event-probability']
] as const;
const bundles = chanceProfiles.map(([labels]) => labels);

export const ChanceProcessGeneratorSchema = {
    profile: [[...new Set(bundles.flat())], selectExactLabelSetMap(chanceProfiles), bundles]
} as const;
export type ChanceProcessGeneratorConfig = ConfigFromSchema<typeof ChanceProcessGeneratorSchema>;

export const spec: GeneratorSpec = {generatorId: 'chance-process', generalLabels: []};
