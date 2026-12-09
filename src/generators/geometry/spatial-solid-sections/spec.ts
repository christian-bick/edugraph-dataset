import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
const solids = [
    [Area.Prism, 'triangular-prism'],
    [Area.Pyramid, 'triangular-pyramid'],
    [Area.Cylinder, 'cylinder'],
    [Area.Cone, 'cone'],
    [Area.Sphere, 'sphere']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'spatial-solid-sections',
    generalLabels: [Area.Plane, Area.IntersectionRelation]
};
export const SpatialSolidSectionsGeneratorSchema = {
    solid: [solids.map(([label]) => label), selectExactLabelMap(solids)]
} as const;
export type SpatialSolidSectionsGeneratorConfig = ConfigFromSchema<typeof SpatialSolidSectionsGeneratorSchema>;
