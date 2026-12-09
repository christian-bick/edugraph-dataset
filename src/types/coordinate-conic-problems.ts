import type {IntegerPlanePoint} from './equations-and-slope.ts';

/** Coefficients of xx·x² + xy·xy + yy·y² + x·x + y·y + constant = 0. */
export type ConicResidual = Readonly<{xx: number; xy: number; yy: number; x: number; y: number; constant: number}>;
export type ConicAxis = 'horizontal' | 'vertical';

/** Positive radius squared stays exact even for a circle such as x² + y² = 3. */
export type CoordinateCircleEquation = Readonly<{
    kind: 'circle'; center: IntegerPlanePoint; radiusSquared: number; residual: ConicResidual;
    radius: Readonly<{kind: 'integer'; value: number}> | Readonly<{kind: 'square-root'; radicand: number}>;
}>;
export type CoordinateParabolaEquation = Readonly<{
    kind: 'parabola'; vertex: IntegerPlanePoint; axis: ConicAxis; focalOffset: number; focus: IntegerPlanePoint;
    directrix: Readonly<{coordinate: 'x' | 'y'; value: number}>; fourP: number; residual: ConicResidual;
}>;
export type CoordinateFocalEquation = Readonly<{
    kind: 'ellipse' | 'hyperbola'; center: IntegerPlanePoint; axis: ConicAxis;
    /** Foci are center ± c along the axis. The sum or absolute difference is 2a. */
    c: number; a: number; aSquared: number; bSquared: number; distanceConstant: number;
    foci: readonly [IntegerPlanePoint, IntegerPlanePoint]; residual: ConicResidual;
}>;
export type CoordinateConicEquation = CoordinateCircleEquation | CoordinateParabolaEquation | CoordinateFocalEquation;
export type CircleSquareCompletion = Readonly<{
    circle: CoordinateCircleEquation; leadingFactor: number; expanded: ConicResidual;
    addX: number; addY: number; rightBeforeCompleting: number;
}>;
export type CoordinateConicRelationsProblem = Readonly<{
    derivation: CoordinateConicEquation; recovery: CircleSquareCompletion;
}>;
