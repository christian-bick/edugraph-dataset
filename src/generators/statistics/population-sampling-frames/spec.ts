import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const PopulationSamplingFramesGeneratorSchema = {} as const;
export type PopulationSamplingFramesGeneratorConfig = ConfigFromSchema<typeof PopulationSamplingFramesGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'population-sampling-frames',
    generalLabels: [Area.SamplingDesign, Area.SamplingBias, Area.StatisticalPopulation]
};
