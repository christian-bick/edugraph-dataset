import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const PopulationSampleObservationsGeneratorSchema = {} as const;
export type PopulationSampleObservationsGeneratorConfig = ConfigFromSchema<typeof PopulationSampleObservationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'population-sample-observations',
    generalLabels: [Area.StatisticalSample, Area.StatisticalPopulation]
};
