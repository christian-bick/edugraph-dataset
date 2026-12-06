import type {IntegerPlanePoint, SlopeTriangle} from '../equations-and-slope.ts';
import type {SlopeTriangleProblem} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

function isIntegerPoint(value: unknown): value is IntegerPlanePoint {
    return isRecord(value) && Number.isSafeInteger(value.x) && Number.isSafeInteger(value.y);
}

function isTriangle(value: unknown): value is SlopeTriangle {
    return isRecord(value) && isIntegerPoint(value.start) && isIntegerPoint(value.corner) && isIntegerPoint(value.end)
        && value.corner.x === value.end.x && value.corner.y === value.start.y
        && value.rise === value.end.y - value.start.y && value.run === value.end.x - value.start.x
        && value.end.x > value.start.x;
}

/** Checks mathematical line membership and the signed coordinate differences before rendering. */
export function isSlopeTriangleProblem(value: unknown): value is SlopeTriangleProblem {
    if (!isRecord(value) || value.kind !== 'slope-triangle-configurations'
        || !isCanonicalSignedRational(value.slope) || !Number.isSafeInteger(value.intercept)
        || !Number.isSafeInteger(value.extent) || (value.extent as number) < 1
        || !Array.isArray(value.triangles) || value.triangles.length !== 2
        || !isTriangle(value.triangles[0]) || !isTriangle(value.triangles[1])) return false;
    const intercept = value.intercept as number;
    const extent = value.extent as number;
    const {numerator, denominator} = value.slope;
    const [left, right] = value.triangles;
    if (left.end.x !== 0 || right.start.x !== 0 || left.run === right.run) return false;
    const onLine = (point: IntegerPlanePoint) => Math.abs(point.x) < extent && Math.abs(point.y) < extent
        && (point.y - intercept) * denominator === point.x * numerator;
    if (![left.start, left.end, right.start, right.end].every(onLine)) return false;
    return value.profile === 'similar-triangles' && numerator !== 0
        || value.profile === 'through-origin' && intercept === 0
        || value.profile === 'with-intercept' && intercept !== 0;
}
