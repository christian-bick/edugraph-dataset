import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {compoundProfileSchema, compoundDesignProfiles} from '../compound-chance-profiles.ts';

export const spec: GeneratorSpec = {generatorId: 'compound-simulation-designs', generalLabels: []};
export const CompoundSimulationDesignsGeneratorSchema = compoundProfileSchema(compoundDesignProfiles);
export type CompoundSimulationDesignsGeneratorConfig = ConfigFromSchema<typeof CompoundSimulationDesignsGeneratorSchema>;
