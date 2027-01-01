import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const line = Area.LineParametrization, plane = Area.NormalVectorEquation;
const distance = [Area.CoordinateDistance, Area.OrthogonalProjection] as const;
const profiles = [
    [[Area.Point, line, ...distance], 'point-line'], [[Area.Point, plane, ...distance], 'point-plane'],
    [[line, Area.ParallelismRelation, ...distance], 'line-line-parallel'], [[line, Area.IntersectionRelation], 'line-line-intersect'],
    [[line, Area.SkewLines, ...distance], 'line-line-skew'],
    [[line, plane, Area.ParallelismRelation, ...distance], 'line-plane-parallel'], [[line, plane, Area.IntersectionRelation], 'line-plane-intersect'],
    [[plane, Area.ParallelismRelation, ...distance], 'plane-plane-parallel'], [[plane, Area.IntersectionRelation], 'plane-plane-intersect']
] as const;
const labels = [...new Set(profiles.flatMap(([labelSet]) => [...labelSet]))];
export const spec: GeneratorSpec = {generatorId: 'spatial-distance-configurations', generalLabels: []};
export const SpatialDistanceConfigurationsGeneratorSchema = {
    profile: [labels, selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type SpatialDistanceConfigurationsGeneratorConfig = ConfigFromSchema<typeof SpatialDistanceConfigurationsGeneratorSchema>;
