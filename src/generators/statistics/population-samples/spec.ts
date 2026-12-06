import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.SampleStatistic, Area.StatisticalVariability, Area.SimpleRandomSampling], 'repeated-roster'],
    [[Area.SampleStatistic, Area.StatisticalVariability, Area.SamplingSimulation], 'repeated-model']
] as const;

export const spec: GeneratorSpec = {generatorId: 'population-samples', generalLabels: []};
export const PopulationSamplesGeneratorSchema = {
    profile: [[...new Set(profiles.flatMap(([labels]) => labels))], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type PopulationSamplesGeneratorConfig = ConfigFromSchema<typeof PopulationSamplesGeneratorSchema>;
