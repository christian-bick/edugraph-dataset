import type {PlaneMeasurementPoint, PlaneMeasurementPointId, PlaneMeasurementSceneProblem} from '../plane-measurement-scene.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const onGrid = (value: unknown): value is number => isSafeInteger(value) && Math.abs(value) <= 64;
const positive = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const point = (value: unknown, id: PlaneMeasurementPointId): value is PlaneMeasurementPoint =>
    isRecord(value) && value.id === id && onGrid(value.x) && onGrid(value.y);

/** Squared lengths are exact for the bounded integer grid. */
const squareDistance = (first: PlaneMeasurementPoint, second: PlaneMeasurementPoint): number =>
    (first.x - second.x) ** 2 + (first.y - second.y) ** 2;

export function isPlaneMeasurementSceneProblem(value: unknown): value is PlaneMeasurementSceneProblem {
    if (!isRecord(value) || value.kind !== 'plane-measurement-scene' || value.lengthUnit !== 'cm'
        || (value.goal !== 'region' && value.goal !== 'boundary') || !isRecord(value.geometry)
        || !isRecord(value.measures)) return false;

    const {geometry, measures} = value;
    const {region, boundary} = measures;
    if (!positive(region) || !positive(boundary)) return false;
    if (geometry.figure === 'circle') {
        const {center, pointOnCircle, radius} = geometry;
        return point(center, 'O') && point(pointOnCircle, 'R') && positive(radius)
            && squareDistance(center, pointOnCircle) === radius ** 2
            && region === radius ** 2 && boundary === 2 * radius;
    }
    if (!isDenseArray(geometry.vertices)) return false;
    const [a, b, c, d] = geometry.vertices;
    if (!point(a, 'A') || !point(b, 'B') || !point(c, 'C') || a.y !== b.y || b.x <= a.x) return false;

    const width = b.x - a.x;
    const height = c.y - a.y;
    if (height <= 0) return false;
    if (geometry.figure === 'rectangle') {
        return geometry.vertices.length === 4 && point(d, 'D') && c.x === b.x && d.x === a.x && d.y === c.y
            && geometry.width === width && geometry.height === height
            && region === width * height && boundary === 2 * (width + height);
    }
    if (geometry.figure !== 'triangle' || geometry.vertices.length !== 3 || !isDenseArray(geometry.sides)
        || geometry.sides.length !== 3 || geometry.altitude !== height) return false;
    const [ab, bc, ca] = geometry.sides;
    return ab === width && positive(bc) && positive(ca) && bc ** 2 === squareDistance(b, c) && ca ** 2 === squareDistance(c, a)
        && region * 2 === width * height && boundary === width + bc + ca;
}
