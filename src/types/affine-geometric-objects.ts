import type {SpatialTriple} from './spatial-vector-configurations.ts';

export type AffineGeometricEquationProblem = Readonly<{
    profile: 'line'; dimension: 2 | 3; base: SpatialTriple; other: SpatialTriple; direction: SpatialTriple;
}> | Readonly<{
    profile: 'plane-parametric' | 'plane-normal'; base: SpatialTriple;
    points: readonly [SpatialTriple, SpatialTriple]; directions: readonly [SpatialTriple, SpatialTriple];
    normal: SpatialTriple; constant: number;
}>;
