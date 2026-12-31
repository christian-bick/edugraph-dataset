import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'survey-planning',
    generalLabels: [Area.StatisticalQuestion, Area.SampleSurvey, Area.StatisticalVariable]
};

export const SurveyPlanningGeneratorSchema = {} as const;
export type SurveyPlanningGeneratorConfig = ConfigFromSchema<typeof SurveyPlanningGeneratorSchema>;
