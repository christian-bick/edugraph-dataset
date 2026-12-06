import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {chanceProfileSchema} from '../chance-profile-schema.ts';

export const spec: GeneratorSpec = {generatorId: 'chance-likelihood', generalLabels: []};
export const ChanceLikelihoodGeneratorSchema = chanceProfileSchema([[[Area.ProbabilityModel], 'interpret-likelihood']]);
export type ChanceLikelihoodGeneratorConfig = ConfigFromSchema<typeof ChanceLikelihoodGeneratorSchema>;
