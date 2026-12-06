import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const modelLabels = [Area.ProbabilityModel, Area.RelativeFrequency] as const;
const modelProfile = [[modelLabels, 'model-and-frequencies']] as const;

export const ChanceProcessGeneratorSchema = {
    profile: [modelLabels, selectExactLabelSetMap(modelProfile), [modelLabels]]
} as const;
export type ChanceProcessGeneratorConfig = ConfigFromSchema<typeof ChanceProcessGeneratorSchema>;

export const spec: GeneratorSpec = {generatorId: 'chance-process', generalLabels: []};
