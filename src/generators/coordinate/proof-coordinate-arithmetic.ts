import type {PlaneCoordinatePair as Pair} from '../../types/geometry-problems.ts';
import {pick, randomInteger} from '../ratio/helpers.ts';

export const add = ([x, y]: Pair, [u, v]: Pair): Pair => [x + u, y + v];
export const scale = ([x, y]: Pair, k: number): Pair => [k * x, k * y];
export const quarterTurn = ([x, y]: Pair): Pair => [-y, x];
export const dot = ([x, y]: Pair, [u, v]: Pair) => x * u + y * v;
export const determinant = ([x, y]: Pair, [u, v]: Pair) => x * v - y * u;
export const samplePoint = (): Pair => [randomInteger(-5, 5), randomInteger(-5, 5)];
export const sampleDirection = (): Pair =>
    pick([
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
        [2, 1],
        [3, -2],
        [-1, 3],
        [-2, -3]
    ] as const);
