import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'observation-records',
    generalLabels: [Area.StatisticalVariable]
};

export const ObservationRecordsGeneratorSchema = {} as const;
export type ObservationRecordsGeneratorConfig = ConfigFromSchema<typeof ObservationRecordsGeneratorSchema>;
