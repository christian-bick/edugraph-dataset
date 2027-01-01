import {Area} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';

export const spec: GeneratorSpec = {generatorId: 'display-choice-data', generalLabels: [Area.StatisticalVariable]};
export const DisplayChoiceDataGeneratorSchema = {} as const;
export type DisplayChoiceDataGeneratorConfig = ConfigFromSchema<typeof DisplayChoiceDataGeneratorSchema>;
