import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {comparativeSamplesSchema} from '../comparative-samples-schema.ts';

export const spec: GeneratorSpec = {generatorId: 'comparative-samples', generalLabels: []};
export const ComparativeSamplesGeneratorSchema = comparativeSamplesSchema(
    'independent-population-samples', [Area.StatisticalPopulation, Area.SimpleRandomSampling]
);
export type ComparativeSamplesGeneratorConfig = ConfigFromSchema<typeof ComparativeSamplesGeneratorSchema>;
