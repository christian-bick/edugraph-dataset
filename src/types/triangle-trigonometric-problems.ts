import type {PlaneCoordinatePair} from './geometry-problems.ts';

/** Side a is opposite A, b is opposite B, and c is opposite C in a nondegenerate triangle. */
export type TriangleTrigonometricProblem = Readonly<{
    kind: 'triangle-trigonometric-relations';
    law: 'area' | 'sines' | 'cosines';
    family: 'right' | 'acute' | 'obtuse';
    unknown: 'length' | 'angle';
    vertices: readonly [PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair];
    sides: readonly [a: number, b: number, c: number];
    angles: readonly [A: number, B: number, C: number];
    altitudeFoot: PlaneCoordinatePair;
}>;
