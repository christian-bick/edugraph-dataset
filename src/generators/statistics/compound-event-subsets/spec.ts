import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {compoundProfileSchema, compoundIdentificationProfiles} from '../compound-chance-profiles.ts';

export const spec: GeneratorSpec = {generatorId: 'compound-event-subsets', generalLabels: []};
export const CompoundEventSubsetsGeneratorSchema = compoundProfileSchema(compoundIdentificationProfiles);
export type CompoundEventSubsetsGeneratorConfig = ConfigFromSchema<typeof CompoundEventSubsetsGeneratorSchema>;
