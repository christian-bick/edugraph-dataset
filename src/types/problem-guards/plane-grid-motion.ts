import type {PlaneCoordinatePair, PlaneGridMotionKind, PlaneGridMotionPolygon, PlaneGridMotionProblem} from '../geometry-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export const planeGridMotions = ['reflection', 'rotation', 'translation'] as const;

function isMotion(value: unknown): value is PlaneGridMotionKind {
    return planeGridMotions.some(motion => motion === value);
}

function isPoint(value: unknown, min: number, max: number): value is PlaneCoordinatePair {
    return isDenseArray(value) && value.length === 2
        && value.every(coordinate => isSafeInteger(coordinate) && coordinate >= min && coordinate <= max);
}

function isPolygon(value: unknown, size: number): value is PlaneGridMotionPolygon {
    return isDenseArray(value) && value.length === 6 && value.every(vertex => isPoint(vertex, 0, size));
}

const pointKey = ([x, y]: PlaneCoordinatePair): string => x + ',' + y;
const outlineKey = (polygon: PlaneGridMotionPolygon): string => polygon.map(pointKey).sort().join(';');

function axisValues(polygon: PlaneGridMotionPolygon, axis: 0 | 1): number[] {
    return [...new Set(polygon.map(point => point[axis]))].sort((a, b) => a - b);
}

function isAsymmetricNotch(source: PlaneGridMotionPolygon): boolean {
    const xs = axisValues(source, 0);
    const ys = axisValues(source, 1);
    const keys = new Set(source.map(pointKey));
    if (xs.length !== 3 || ys.length !== 3 || keys.size !== 6) return false;
    const [left, innerX, right] = xs;
    const [bottom, innerY, top] = ys;
    if (right! - left! === top! - bottom!) return false;

    const corners = [[left!, bottom!], [right!, bottom!], [right!, top!], [left!, top!]] as const;
    const missing = corners.filter(corner => !keys.has(pointKey(corner)));
    if (missing.length !== 1) return false;
    const [cutX, cutY] = missing[0]!;
    const notchCorners = [[innerX!, innerY!], [cutX, innerY!], [innerX!, cutY!]] as const;
    if (!notchCorners.every(point => keys.has(pointKey(point)))) return false;

    return source.every(([x, y], index) => {
        const [nextX, nextY] = source[(index + 1) % source.length]!;
        return x === nextX || y === nextY;
    });
}

function isQuarterTurn([x, y]: PlaneCoordinatePair, [imageX, imageY]: PlaneCoordinatePair,
    [centerX, centerY]: PlaneCoordinatePair, quarterTurns: 1 | 3): boolean {
    const dx = x - centerX;
    const dy = y - centerY;
    const rotatedX = imageX - centerX;
    const rotatedY = imageY - centerY;
    const squaredRadius = dx * dx + dy * dy;
    const cross = dx * rotatedY - dy * rotatedX;
    return rotatedX * rotatedX + rotatedY * rotatedY === squaredRadius
        && dx * rotatedX + dy * rotatedY === 0
        && (squaredRadius === 0 || (quarterTurns === 1 ? cross > 0 : cross < 0));
}

export function isPlaneGridMotionProblem(value: unknown): value is PlaneGridMotionProblem {
    if (!isRecord(value) || value.kind !== 'plane-grid-motion' || value.gridSize !== 16 || !isMotion(value.motion)
        || !isPolygon(value.source, value.gridSize) || !isRecord(value.images)) return false;

    const {gridSize, source, reflection, rotation, translation, images} = value;
    if (!isRecord(reflection) || (reflection.axis !== 'vertical' && reflection.axis !== 'horizontal')
        || !isSafeInteger(reflection.coordinate) || reflection.coordinate <= 0 || reflection.coordinate >= gridSize
        || !isRecord(rotation) || !isPoint(rotation.center, 0, gridSize)
        || (rotation.quarterTurns !== 1 && rotation.quarterTurns !== 3)
        || !isRecord(translation) || !isPoint(translation.offset, -gridSize, gridSize)) return false;

    const {reflection: reflected, rotation: rotated, translation: translated} = images;
    if (!isPolygon(reflected, gridSize) || !isPolygon(rotated, gridSize) || !isPolygon(translated, gridSize)
        || !isAsymmetricNotch(source) || new Set([source, reflected, rotated, translated].map(outlineKey)).size !== 4) return false;

    const normal = reflection.axis === 'vertical' ? 0 : 1;
    const {coordinate} = reflection;
    if (!source.every(point => point[normal] < coordinate) && !source.every(point => point[normal] > coordinate)) return false;

    const {center, quarterTurns} = rotation;
    const [offsetX, offsetY] = translation.offset;
    return source.every((point, index) => {
        const mirrored = reflected[index]!;
        const [x, y] = point;
        const [translatedX, translatedY] = translated[index]!;
        return point[normal] + mirrored[normal] === 2 * coordinate && point[1 - normal] === mirrored[1 - normal]
            && isQuarterTurn(point, rotated[index]!, center, quarterTurns)
            && translatedX - x === offsetX && translatedY - y === offsetY;
    });
}
