import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {chanceProfileSchema} from '../chance-profile-schema.ts';

export const spec: GeneratorSpec = {generatorId: 'uniform-chance-event', generalLabels: []};
export const UniformChanceEventGeneratorSchema = chanceProfileSchema([[[Area.DiscreteUniformDistribution, Area.ClassicalProbability], 'uniform-event-probability']]);
export type UniformChanceEventGeneratorConfig = ConfigFromSchema<typeof UniformChanceEventGeneratorSchema>;
