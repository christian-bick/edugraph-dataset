import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.CoordinateDistance, Area.VectorComponents, Area.VectorMagnitude, Area.DotProduct], 'displacement'],
    [[Area.AngleCalculation, Area.DotProduct, Area.VectorMagnitude], 'dot-angle'],
    [[Area.AngleCalculation, Area.LawOfCosines, Area.CoordinateDistance], 'cosine-angle'],
    [[Area.DotProduct, Area.VectorMagnitude, Area.AcuteAngle], 'acute'],
    [[Area.DotProduct, Area.VectorMagnitude, Area.RightAngle, Area.VectorOrthogonality], 'perpendicular'],
    [[Area.DotProduct, Area.VectorMagnitude, Area.ObtuseAngle], 'obtuse']
] as const;
const labels = [...new Set(profiles.flatMap(([labelSet]) => [...labelSet]))];
export const spec: GeneratorSpec = {generatorId: 'spatial-vector-configurations', generalLabels: []};
export const SpatialVectorConfigurationsGeneratorSchema = {profile: [labels, selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]} as const;
export type SpatialVectorConfigurationsGeneratorConfig = ConfigFromSchema<typeof SpatialVectorConfigurationsGeneratorSchema>;
