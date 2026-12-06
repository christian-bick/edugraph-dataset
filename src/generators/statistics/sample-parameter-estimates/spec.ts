import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const SampleParameterEstimatesGeneratorSchema = {} as const;
export type SampleParameterEstimatesGeneratorConfig = ConfigFromSchema<typeof SampleParameterEstimatesGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'sample-parameter-estimates',
    generalLabels: [Area.ParameterEstimation, Area.SimpleRandomSampling]
};
