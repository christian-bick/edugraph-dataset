export type CirclePerimeterRefinementProblem = Readonly<{
    radii: readonly [number, number];
    sides: readonly number[];
    perimeterRows: readonly Readonly<{sides: number; perimeters: readonly [number, number]}>[];
}>;
export type SolidVolumeArgumentProblem = Readonly<{
    solid: 'prism' | 'pyramid' | 'cylinder' | 'cone' | 'sphere';
    style: 'derive' | 'compare';
    radius: number;
    height: number;
    baseArea: number;
    oblique: boolean;
}>;
export type RevolutionProblem = Readonly<{
    profile: 'rectangle-edge' | 'rectangle-offset' | 'right-triangle' | 'semicircle';
    radius: number;
    height: number;
    gap: number;
}>;
