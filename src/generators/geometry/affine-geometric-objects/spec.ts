import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.LineParametrization, Area.VectorComponents, Scope.TwoDimensional], 'line-2d'],
    [[Area.LineParametrization, Area.VectorComponents, Scope.ThreeDimensional], 'line-3d'],
    [[Area.PlaneParametrization, Area.LinearIndependence, Scope.ThreeDimensional], 'plane-parametric'],
    [[Area.NormalVectorEquation, Area.NormalVector, Scope.ThreeDimensional], 'plane-normal']
] as const;
const labels = [...new Set(profiles.flatMap(([labelSet]) => [...labelSet]))];
export const spec: GeneratorSpec = {generatorId: 'affine-geometric-objects', generalLabels: []};
export const AffineGeometricObjectsGeneratorSchema = {profile: [labels, selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]} as const;
export type AffineGeometricObjectsGeneratorConfig = ConfigFromSchema<typeof AffineGeometricObjectsGeneratorSchema>;
