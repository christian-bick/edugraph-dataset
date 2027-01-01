import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'survey-output',
    generalLabels: [Area.StatisticalVariable, Area.FrequencyDistribution]
};
export const SurveyOutputGeneratorSchema = {} as const;
export type SurveyOutputGeneratorConfig = ConfigFromSchema<typeof SurveyOutputGeneratorSchema>;
