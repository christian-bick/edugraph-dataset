import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {compoundProfileSchema, compoundIdentificationProfiles} from '../compound-chance-profiles.ts';

export const spec: GeneratorSpec = {generatorId: 'compound-event-subsets', generalLabels: []};
const eventAndSpace = [Area.ProbabilityEvent, Area.SampleSpace] as const;
export const CompoundEventSubsetsGeneratorSchema = compoundProfileSchema([
    ...compoundIdentificationProfiles,
    [[...eventAndSpace, Area.SubsetIdentification], 'attributes'],
    [[...eventAndSpace, Area.SetUnion], 'union'],
    [[...eventAndSpace, Area.SetIntersection], 'intersection'],
    [[...eventAndSpace, Area.SetComplement], 'complement']
] as const);
export type CompoundEventSubsetsGeneratorConfig = ConfigFromSchema<typeof CompoundEventSubsetsGeneratorSchema>;
