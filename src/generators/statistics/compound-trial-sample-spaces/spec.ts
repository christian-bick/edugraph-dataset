import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {compoundProfileSchema, compoundEnumerationProfiles} from '../compound-chance-profiles.ts';

export const spec: GeneratorSpec = {generatorId: 'compound-trial-sample-spaces', generalLabels: []};
export const CompoundTrialSampleSpacesGeneratorSchema = compoundProfileSchema(compoundEnumerationProfiles);
export type CompoundTrialSampleSpacesGeneratorConfig = ConfigFromSchema<typeof CompoundTrialSampleSpacesGeneratorSchema>;
