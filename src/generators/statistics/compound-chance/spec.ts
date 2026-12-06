import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {compoundEstimateProfiles, compoundProfileSchema} from '../compound-chance-profiles.ts';

export const spec: GeneratorSpec = {generatorId: 'compound-chance', generalLabels: []};
export const CompoundChanceGeneratorSchema = compoundProfileSchema(compoundEstimateProfiles);
export type CompoundChanceGeneratorConfig = ConfigFromSchema<typeof CompoundChanceGeneratorSchema>;
