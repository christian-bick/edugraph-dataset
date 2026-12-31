import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'landmark-layouts',
    generalLabels: [Area.SpatialPosition]
};

export const LandmarkLayoutsGeneratorSchema = {} as const;
export type LandmarkLayoutsGeneratorConfig = ConfigFromSchema<typeof LandmarkLayoutsGeneratorSchema>;
