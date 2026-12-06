import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const SimpleRandomRosterSamplesGeneratorSchema = {} as const;
export type SimpleRandomRosterSamplesGeneratorConfig = ConfigFromSchema<typeof SimpleRandomRosterSamplesGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'simple-random-roster-samples',
    generalLabels: [Area.StatisticalPopulation, Area.SimpleRandomSampling]
};
