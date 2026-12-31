import type {
    PlaneCoordinatePair, PlaneGridResizeFactor, PlaneGridResizePolygon, PlaneGridResizingProblem
} from '../geometry-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export const planeGridResizeSize = 16;

const samePoint = ([x, y]: PlaneCoordinatePair, [otherX, otherY]: PlaneCoordinatePair) => x === otherX && y === otherY;

function isInteriorGridPoint(value: unknown): value is PlaneCoordinatePair {
    return isDenseArray(value) && value.length === 2
        && value.every(coordinate => isSafeInteger(coordinate) && coordinate > 0 && coordinate < planeGridResizeSize);
}

function isGridOutline(value: unknown): value is PlaneGridResizePolygon {
    return isDenseArray(value) && value.length === 6 && value.every(isInteriorGridPoint);
}

type Edge = readonly [PlaneCoordinatePair, PlaneCoordinatePair];

function rangesOverlap(first: Edge, second: Edge, axis: 0 | 1): boolean {
    const [a, b] = [first[0][axis], first[1][axis]];
    const [c, d] = [second[0][axis], second[1][axis]];
    return Math.max(Math.min(a, b), Math.min(c, d)) <= Math.min(Math.max(a, b), Math.max(c, d));
}

function isSimpleOrthogonalOutline(outline: PlaneGridResizePolygon): boolean {
    const edges = outline.map((point, index): Edge => [point, outline[(index + 1) % outline.length]!]);
    const rightAngles = edges.every(([a, b], index) => {
        const [c, d] = edges[(index + 1) % edges.length]!;
        const vertical = a[0] === b[0];
        const horizontal = a[1] === b[1];
        return vertical !== horizontal && vertical !== (c[0] === d[0]);
    });
    if (!rightAngles) return false;

    return edges.every((edge, index) => edges.every((other, otherIndex) =>
        otherIndex <= index + 1 || (index === 0 && otherIndex === edges.length - 1)
        || !rangesOverlap(edge, other, 0) || !rangesOverlap(edge, other, 1)));
}

/** Keep the marked corner fixed and scale each horizontal and vertical displacement from it. */
export function resizePlaneGridOutline(
    [a, b, c, d, e, f]: PlaneGridResizePolygon, [anchorX, anchorY]: PlaneCoordinatePair, factor: PlaneGridResizeFactor
): PlaneGridResizePolygon {
    const resize = ([x, y]: PlaneCoordinatePair): PlaneCoordinatePair =>
        [anchorX + (x - anchorX) * factor, anchorY + (y - anchorY) * factor];
    return [resize(a), resize(b), resize(c), resize(d), resize(e), resize(f)];
}

export function isPlaneGridResizingProblem(value: unknown): value is PlaneGridResizingProblem {
    if (!isRecord(value) || value.kind !== 'plane-grid-resizing' || value.gridSize !== planeGridResizeSize
        || (value.factor !== 2 && value.factor !== 0.5) || !isInteriorGridPoint(value.anchor)
        || !isGridOutline(value.source) || !isGridOutline(value.image)) return false;

    const {source, image, anchor, factor} = value;
    return samePoint(source[0], anchor) && isSimpleOrthogonalOutline(source)
        && resizePlaneGridOutline(source, anchor, factor).every((point, index) => samePoint(point, image[index]!));
}
