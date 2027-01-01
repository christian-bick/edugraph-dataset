import type {PlaneCoordinatePair} from './geometry-problems.ts';

export type ConstructionTriangle = readonly [PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair];
export type TheoremConstructionProblem =
    | Readonly<{kind: 'theorem-construction'; theorem: 'pythagoras'; legs: readonly [number, number]; targetSquared: number}>
    | Readonly<{kind: 'theorem-construction'; theorem: 'similarity'; original: ConstructionTriangle; factor: number}>;

export const constructionTriangle = (problem: TheoremConstructionProblem): ConstructionTriangle =>
    problem.theorem === 'similarity' ? problem.original : [[0, 0], [problem.legs[0], 0], [0, problem.legs[1]]];

export const pointDistanceSquared = ([x, y]: PlaneCoordinatePair, [u, v]: PlaneCoordinatePair) => (u - x) ** 2 + (v - y) ** 2;

export const scaleConstruction = (source: ConstructionTriangle, factor: number): ConstructionTriangle => {
    const [center, b, c] = source;
    const scale = ([x, y]: PlaneCoordinatePair): PlaneCoordinatePair =>
        [center[0] + (x - center[0]) * factor, center[1] + (y - center[1]) * factor];
    return [center, scale(b), scale(c)];
};
