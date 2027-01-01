export type BoundedCurveRegion = Readonly<{
    profile: 'area'; center: number; halfWidth: number; level: number; factor: number;
    intersections: readonly [number, number, number]; lobeArea: number;
}>;
export type RevolvedCurveRegion = Readonly<{
    profile: 'volume'; end: number; outerStart: number; inner: number; piCoefficientNumerator: number;
}>;
export type IntegralRegionProblem = BoundedCurveRegion | RevolvedCurveRegion;
