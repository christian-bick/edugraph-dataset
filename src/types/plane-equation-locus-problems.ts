import type {CoordinateCircleEquation, CoordinateParabolaEquation} from './coordinate-conic-problems.ts';
import type {IntegerPlanePoint, PlaneLine} from './equations-and-slope.ts';
import type {AlgebraicScalar} from './problems.ts';

/** When the free variable is y and the slope is zero the line is vertical. */
export type ParametricPlaneLine = Readonly<{
    kind: 'line'; free: 'x' | 'y'; slope: number; intercept: number; equation: PlaneLine;
}>;
/** The value is rational + radical·√d, with one common d for both coordinates and checks. */
export type QuadraticRealCoordinate = Readonly<{rational: AlgebraicScalar; radical: AlgebraicScalar}>;
export type MixedIntersection = Readonly<{
    radicand: number; x: QuadraticRealCoordinate; y: QuadraticRealCoordinate;
    lineResidual: QuadraticRealCoordinate; conicResidual: QuadraticRealCoordinate;
}>;
export type MixedSystemProblem = Readonly<{
    line: ParametricPlaneLine; conic: CoordinateCircleEquation | CoordinateParabolaEquation; extent: number;
    /** Substitution gives at²+bt+c=0 in the free coordinate. */
    reduction: Readonly<{a: number; b: number; c: number; discriminant: number | null}>;
    intersectionKind: 'secant' | 'tangent' | 'disjoint' | 'single-crossing';
    solutions: readonly MixedIntersection[];
}>;
export type EquationLocusTestPoint = Readonly<{point: IntegerPlanePoint; left: number; right: number}>;
export type PlaneEquationLociProblem = Readonly<{
    equation: ParametricPlaneLine | CoordinateCircleEquation; extent: number;
    candidates: readonly EquationLocusTestPoint[]; beyondWindow: EquationLocusTestPoint;
}>;
