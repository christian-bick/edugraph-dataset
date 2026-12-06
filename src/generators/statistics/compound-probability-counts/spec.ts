import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {compoundProfileSchema, compoundProbabilityProfiles} from '../compound-chance-profiles.ts';

export const spec: GeneratorSpec = {generatorId: 'compound-probability-counts', generalLabels: []};
export const CompoundProbabilityCountsGeneratorSchema = compoundProfileSchema(compoundProbabilityProfiles);
export type CompoundProbabilityCountsGeneratorConfig = ConfigFromSchema<typeof CompoundProbabilityCountsGeneratorSchema>;
