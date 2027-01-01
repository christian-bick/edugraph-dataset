export type SpatialTriple = readonly [number, number, number];
export type SpatialVectorProfile = 'displacement' | 'dot-angle' | 'cosine-angle' | 'acute' | 'perpendicular' | 'obtuse';

export type SpatialDisplacementProblem = Readonly<{
    profile: 'displacement'; start: SpatialTriple; end: SpatialTriple; direction: SpatialTriple; squaredLength: number;
}>;
export type SpatialAngleProblem = Readonly<{
    profile: 'dot-angle' | 'cosine-angle'; vertex: SpatialTriple; ends: readonly [SpatialTriple, SpatialTriple];
    directions: readonly [SpatialTriple, SpatialTriple]; squaredLengths: readonly [number, number, number];
    dot: number; degrees: number;
}>;
export type DotProductInterpretationProblem = Readonly<{
    profile: 'acute' | 'perpendicular' | 'obtuse'; magnitudes: readonly [number, number]; dot: number;
}>;
export type SpatialVectorProblem = SpatialDisplacementProblem | SpatialAngleProblem | DotProductInterpretationProblem;
