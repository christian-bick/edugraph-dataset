import {Area} from 'edugraph-ts';
import {selectExactMatch} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'curved-solid-volume-relations',
    generalLabels: [Area.VolumeCalculation, Area.Pi, Area.Equation]
};
export const CurvedSolidVolumeRelationsGeneratorSchema = {
    solid: [[Area.Cone, Area.Cylinder, Area.Sphere], selectExactMatch]
} as const;
export type CurvedSolidVolumeRelationsGeneratorConfig =
    ConfigFromSchema<typeof CurvedSolidVolumeRelationsGeneratorSchema>;
