import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {chanceProfileSchema} from '../chance-profile-schema.ts';

export const spec: GeneratorSpec = {generatorId: 'uniform-chance-model', generalLabels: []};
export const UniformChanceModelGeneratorSchema = chanceProfileSchema([[[Area.DiscreteUniformDistribution, Area.SampleSpace], 'construct-uniform-model']]);
export type UniformChanceModelGeneratorConfig = ConfigFromSchema<typeof UniformChanceModelGeneratorSchema>;
