import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {chanceProfileSchema} from '../chance-profile-schema.ts';

export const spec: GeneratorSpec = {generatorId: 'chance-event-order', generalLabels: []};
export const ChanceEventOrderGeneratorSchema = chanceProfileSchema([[[Area.ProbabilityModel, Area.NumericOrder], 'order-likelihood']]);
export type ChanceEventOrderGeneratorConfig = ConfigFromSchema<typeof ChanceEventOrderGeneratorSchema>;
