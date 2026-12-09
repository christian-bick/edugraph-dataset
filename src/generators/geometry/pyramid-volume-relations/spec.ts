import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'pyramid-volume-relations',
    generalLabels: [Area.Pyramid, Area.VolumeCalculation, Area.Equation]
};
export const PyramidVolumeRelationsGeneratorSchema = {} as const;
export type PyramidVolumeRelationsGeneratorConfig = ConfigFromSchema<typeof PyramidVolumeRelationsGeneratorSchema>;
