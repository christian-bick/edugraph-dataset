import type {CoordinatePolygonMeasuresProblem, DirectedSegmentRatioProblem, PolygonMeasureProfile} from '../coordinate-measure-problems.ts';
import type {IntegerPlanePoint} from '../equations-and-slope.ts';
import {affineScalar} from './algebra-affine.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isSimpleCoordinatePolygon} from './polygon-geometry.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isPoint = (value: unknown): value is IntegerPlanePoint =>
    isRecord(value) && isSafeInteger(value.x) && isSafeInteger(value.y);

function safeInteger(value: bigint): number {
    const number = Number(value);
    if (!isSafeInteger(number)) throw new RangeError('Coordinate calculation exceeds the exact integer range.');
    return number;
}

export function directedSegmentRatio(start: IntegerPlanePoint, end: IntegerPlanePoint,
    firstShare: number, secondShare: number): DirectedSegmentRatioProblem {
    if (!isPoint(start) || !isPoint(end) || (start.x === end.x && start.y === end.y)
        || !isSafeInteger(firstShare) || !isSafeInteger(secondShare) || firstShare < 1 || secondShare < 1) {
        throw new RangeError('Use distinct ordered endpoints and two positive integer shares.');
    }
    const m = BigInt(firstShare), n = BigInt(secondShare);
    const coordinate = (axis: 'x' | 'y') => affineScalar(n * BigInt(start[axis]) + m * BigInt(end[axis]), m + n);
    return {start, end, firstShare, secondShare,
        displacement: {x: safeInteger(BigInt(end.x) - BigInt(start.x)), y: safeInteger(BigInt(end.y) - BigInt(start.y))},
        fractionFromStart: affineScalar(m, m + n), divisionPoint: {x: coordinate('x'), y: coordinate('y')}};
}

export function isDirectedSegmentRatio(value: unknown): value is DirectedSegmentRatioProblem {
    if (!isRecord(value) || !isPoint(value.start) || !isPoint(value.end)
        || !isSafeInteger(value.firstShare) || !isSafeInteger(value.secondShare)) return false;
    try {
        return sameStatementEvidence(directedSegmentRatio(value.start, value.end, value.firstShare, value.secondShare), value);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}

/** Reuse the same exact simple-boundary test as the coordinate-aligned polygon producer. */
export function coordinatePolygonMeasures(profile: PolygonMeasureProfile, vertices: readonly IntegerPlanePoint[]): CoordinatePolygonMeasuresProblem {
    if (!isDenseArray(vertices) || !vertices.every(isPoint) || !isSimpleCoordinatePolygon(vertices.map(p => ({
        x: {numerator: p.x, denominator: 1}, y: {numerator: p.y, denominator: 1}
    })))) throw new RangeError('Use distinct vertices in simple cyclic boundary order.');
    const next = (index: number) => vertices[(index + 1) % vertices.length]!;
    if (profile === 'perimeter') {
        const radicals = new Map<number, number>();
        let integerPart = 0n;
        const edges = vertices.map((p, index) => {
            const q = next(index), dx = BigInt(q.x) - BigInt(p.x), dy = BigInt(q.y) - BigInt(p.y);
            const squared = dx * dx + dy * dy, squaredLength = safeInteger(squared);
            const root = Math.trunc(Math.sqrt(squaredLength));
            const integerLength = BigInt(root) ** 2n === squared ? root : null;
            if (integerLength === null) radicals.set(squaredLength, (radicals.get(squaredLength) ?? 0) + 1);
            else integerPart += BigInt(integerLength);
            return {dx: safeInteger(dx), dy: safeInteger(dy), squaredLength, integerLength};
        });
        return {profile, vertices, edges, perimeter: {integerPart: safeInteger(integerPart),
            radicals: [...radicals].sort(([a], [b]) => a - b).map(([radicand, count]) => ({radicand, count}))}};
    }
    if (profile === 'rectangle-area') {
        if (vertices.length !== 4 || !vertices.every((p, i) => {
            const previous = vertices[(i + 3) % 4]!, q = next(i);
            return (BigInt(previous.x) - BigInt(p.x)) * (BigInt(q.x) - BigInt(p.x))
                + (BigInt(previous.y) - BigInt(p.y)) * (BigInt(q.y) - BigInt(p.y)) === 0n;
        })) throw new RangeError('A rectangle must have four right angles.');
    } else if (profile !== 'triangle-area' || vertices.length !== 3) {
        throw new RangeError('Select the area of a triangle or rectangle.');
    }
    const products = vertices.map((p, i) => ({
        forward: safeInteger(BigInt(p.x) * BigInt(next(i).y)), reverse: safeInteger(BigInt(p.y) * BigInt(next(i).x))
    }));
    const doubleArea = products.reduce((sum, term) => sum + BigInt(term.forward) - BigInt(term.reverse), 0n);
    return {profile, vertices, products, signedDoubleArea: safeInteger(doubleArea), area: affineScalar(doubleArea < 0n ? -doubleArea : doubleArea, 2n)};
}

export function isCoordinatePolygonMeasures(value: unknown): value is CoordinatePolygonMeasuresProblem {
    if (!isRecord(value) || !isDenseArray(value.vertices) || !value.vertices.every(isPoint)
        || (value.profile !== 'perimeter' && value.profile !== 'triangle-area' && value.profile !== 'rectangle-area')) return false;
    try {
        return sameStatementEvidence(coordinatePolygonMeasures(value.profile, value.vertices), value);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
