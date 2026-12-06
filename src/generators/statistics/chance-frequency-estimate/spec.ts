import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {chanceProfileSchema} from '../chance-profile-schema.ts';

export const spec: GeneratorSpec = {generatorId: 'chance-frequency-estimate', generalLabels: []};
export const ChanceFrequencyEstimateGeneratorSchema = chanceProfileSchema([
    [[Area.RandomExperiment, Area.RelativeFrequency, Area.ParameterEstimation], 'estimate-observed'],
    [[Area.RandomExperiment, Area.RelativeFrequency, Area.SamplingSimulation, Area.MonteCarloEstimation], 'estimate-simulated']
]);
export type ChanceFrequencyEstimateGeneratorConfig = ConfigFromSchema<typeof ChanceFrequencyEstimateGeneratorSchema>;
