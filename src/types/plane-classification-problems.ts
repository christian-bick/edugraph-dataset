import type {PlaneCoordinatePair as Point, PlaneMotion} from './geometry-problems.ts';

type Triangle = readonly [Point, Point, Point];
export type PlaneSimilarityDecisionProblem = Readonly<{
    source: Triangle;
    image: Triangle;
    sourceSquared: readonly [number, number, number];
    imageSquared: readonly [number, number, number];
    similarity: Readonly<{scale: number; quarterTurns: 1 | 3; translation: Point}> | null;
}>;
export type TriangleSimilarityCorrespondenceProblem = Readonly<{
    kind: 'triangle-similarity-correspondences';
    source: Triangle;
    image: Triangle;
    imageNames: readonly [string, string, string];
    scale: 0.5 | 2;
    rigidMotion: Exclude<PlaneMotion, {kind: 'dilation'}>;
    /** In cyclic order AB, BC, CA. */
    sideLengths: readonly [number, number, number];
}>;

export type MetricMap =
    | Readonly<{kind: 'translation'; offset: Point}>
    | Readonly<{kind: 'dilation'; scale: 0.5 | 2}>
    | Readonly<{kind: 'horizontal-stretch'; factor: 2 | 3}>;

export type PlaneMapMetricProblem = Readonly<{
    kind: 'plane-map-metric-relations';
    /** O is the common vertex of OA and OB. */
    points: Triangle;
    trials: readonly Readonly<{map: MetricMap; image: Triangle; squaredLengthOA: number; dotProduct: number}>[];
}>;

export type SymmetryPolygon = 'rectangle' | 'parallelogram' | 'trapezoid' | 'regular';
export type AxisAnchor = Readonly<{kind: 'vertex' | 'midpoint'; index: number}>;
export type SymmetryAxis = readonly [AxisAnchor, AxisAnchor];
export type PolygonSymmetryProblem = Readonly<{
    kind: 'polygon-symmetry-relations';
    polygon: SymmetryPolygon;
    vertices: readonly Point[];
    /** Applies to all nonidentity rotations. */
    center?: Point;
    rotations: readonly number[];
    axes: readonly SymmetryAxis[];
}>;
