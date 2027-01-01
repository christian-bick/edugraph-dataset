import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Scope.TwoDimensional, Area.CoordinateAxes, Area.OrderedCoordinatePair], 2],
    [[Scope.ThreeDimensional, Area.CartesianSpace], 3]
] as const;
export const spec: GeneratorSpec = {generatorId: 'dimensioned-geometric-scenes', generalLabels: [Scope.CartesianCoordinateSystem]};
export const DimensionedGeometricScenesGeneratorSchema = {
    dimension: [profiles.flatMap(([labels]) => labels), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type DimensionedGeometricScenesGeneratorConfig = ConfigFromSchema<typeof DimensionedGeometricScenesGeneratorSchema>;
