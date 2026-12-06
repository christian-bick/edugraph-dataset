import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {comparativeSamplesSchema} from '../comparative-samples-schema.ts';

export const spec: GeneratorSpec = {generatorId: 'sample-distribution-overlap', generalLabels: []};
export const SampleDistributionOverlapGeneratorSchema = comparativeSamplesSchema('spread-scaled-overlap', [Area.Difference, Area.Division]);
export type SampleDistributionOverlapGeneratorConfig = ConfigFromSchema<typeof SampleDistributionOverlapGeneratorSchema>;
