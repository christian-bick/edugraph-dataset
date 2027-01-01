import type {SpatialTriple} from './spatial-vector-configurations.ts';

export type SpatialLine = Readonly<{kind: 'line'; base: SpatialTriple; direction: SpatialTriple}>;
export type SpatialPlane = Readonly<{kind: 'plane'; normal: SpatialTriple; constant: number}>;
export type SpatialObject = SpatialLine | SpatialPlane;
export type SpatialWitness = Readonly<{point: SpatialTriple; parameter?: number}>;
export type SpatialDistanceProblem = Readonly<{
    kind: 'point-distance'; point: SpatialTriple; object: SpatialObject; foot: SpatialWitness;
    separation: SpatialTriple; squaredDistance: number;
}> | Readonly<{
    kind: 'object-distance'; first: SpatialObject; second: SpatialObject; relation: 'parallel' | 'intersect' | 'skew';
    feet: readonly [SpatialWitness, SpatialWitness]; separation: SpatialTriple; squaredDistance: number;
}>;

export const spatialDot = ([x, y, z]: SpatialTriple, [a, b, c]: SpatialTriple): number => x * a + y * b + z * c;
export const spatialScale = ([x, y, z]: SpatialTriple, factor: number): SpatialTriple => [x * factor + 0, y * factor + 0, z * factor + 0];
export const spatialAdd = ([x, y, z]: SpatialTriple, [a, b, c]: SpatialTriple): SpatialTriple => [x + a, y + b, z + c];
export const spatialSubtract = ([x, y, z]: SpatialTriple, [a, b, c]: SpatialTriple): SpatialTriple => [x - a, y - b, z - c];
export const spatialCross = ([x, y, z]: SpatialTriple, [a, b, c]: SpatialTriple): SpatialTriple => [y * c - z * b, z * a - x * c, x * b - y * a];
