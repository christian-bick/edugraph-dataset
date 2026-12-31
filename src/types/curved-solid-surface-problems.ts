type CurvedSolidSurface = Readonly<{
    kind: 'curved-solid-surface-relations';
    unit: 'cm';
    radius: number;
    surfaceAreaPiCoefficient: number;
}>;

/** Lengths are in centimeters. Each coefficient keeps the corresponding multiple of π exact. */
export type CylinderSurfaceProblem = CurvedSolidSurface & Readonly<{
    solid: 'cylinder';
    height: number;
    circumferencePiCoefficient: number;
    diskAreaPiCoefficient: number;
    lateralAreaPiCoefficient: number;
}>;

export type CurvedSolidSurfaceProblem = CylinderSurfaceProblem;
