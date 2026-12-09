import type {IntegerPlanePoint, PlaneLine, PlanePoint} from './equations-and-slope.ts';

export type PlaneInequality = PlaneLine & Readonly<{relation: '<' | '≤' | '>' | '≥'}>;
export type GraphedHalfPlane = PlaneInequality & Readonly<{
    endpoints: readonly [PlanePoint, PlanePoint];
    testPoint: IntegerPlanePoint;
    testValue: number;
}>;

/** Polygon vertices clip the closure to the viewing window. Mathematical boundaries and their
 * inclusion come from the inequalities, and the region classification describes the whole plane. */
export type PlanarInequalityProblem = Readonly<{
    kind: 'planar-linear-inequalities';
    extent: number;
    constraints: readonly [GraphedHalfPlane, ...GraphedHalfPlane[]];
    polygon: readonly PlanePoint[];
    corners: readonly Readonly<{point: PlanePoint; included: boolean}>[];
    region:
        | Readonly<{kind: 'empty'}>
        | Readonly<{kind: 'bounded'; witness: IntegerPlanePoint}>
        | Readonly<{kind: 'unbounded'; witness: IntegerPlanePoint; direction: IntegerPlanePoint}>;
}>;
