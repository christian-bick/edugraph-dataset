import type {PlaneCoordinatePair} from './geometry-problems.ts';

/** Polygon vertices in matching order before and after the same origin-preserving linear map. */
export type PlaneMatrixMapProblem = Readonly<{
    matrix: readonly [PlaneCoordinatePair, PlaneCoordinatePair];
    original: readonly PlaneCoordinatePair[];
    image: readonly PlaneCoordinatePair[];
    determinant: number;
    originalArea: number;
    imageArea: number;
}>;
