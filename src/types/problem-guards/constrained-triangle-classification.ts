import type {ConstrainedTriangleClassificationProblem, TriangleDeterminationCase, TriangleSsaIntersection} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

type SsaCase = Extract<TriangleDeterminationCase, {kind: 'ssa'}>;
const positiveMeasure = (value: unknown): value is number => isSafeInteger(value) && value > 0 && value <= 1000;
const positiveAngle = (value: unknown): value is number => positiveMeasure(value) && value < 180;

/** Classifies the intersections by exact comparisons of squared distances. */
export function exactSsaIntersections(ac: number, bc: number):
    Pick<SsaCase, 'altitude' | 'footDistanceSquared' | 'intersectionOffsetSquared' | 'intersections' | 'excludedPoint' | 'solutionCount'> {
    const altitude = ac / 2;
    const footDistanceSquared = ac ** 2 - altitude ** 2;
    const intersectionOffsetSquared = bc ** 2 - altitude ** 2;
    if (intersectionOffsetSquared < 0) {
        return {altitude, footDistanceSquared, intersectionOffsetSquared, intersections: [], excludedPoint: null, solutionCount: 0};
    }
    if (intersectionOffsetSquared === 0) {
        return {altitude, footDistanceSquared, intersectionOffsetSquared, intersections: ['tangent'], excludedPoint: null, solutionCount: 1};
    }
    if (intersectionOffsetSquared < footDistanceSquared) {
        return {altitude, footDistanceSquared, intersectionOffsetSquared, intersections: ['near', 'far'], excludedPoint: null, solutionCount: 2};
    }
    const excludedPoint = intersectionOffsetSquared === footDistanceSquared ? 'origin' : 'behind-ray';
    return {altitude, footDistanceSquared, intersectionOffsetSquared, intersections: ['far'], excludedPoint, solutionCount: 1};
}

function isSideTriple(row: Record<string, unknown>): boolean {
    if (!isDenseArray(row.sides) || row.sides.length !== 3 || !row.sides.every(positiveMeasure)) return false;
    const [ab, ac, bc] = row.sides;
    const longest = Math.max(ab, ac, bc);
    const shorter = ab + ac + bc - longest;
    if (row.longestSideIndex !== row.sides.indexOf(longest) || row.shorterSideSum !== shorter) return false;
    // Closing SSS examples use a verified right triangle, so the exact lengths also define its coordinates.
    return shorter <= longest ? row.solutionCount === 0 : row.solutionCount === 1 && ab ** 2 + ac ** 2 === bc ** 2;
}

function isAngleTriple(row: Record<string, unknown>): boolean {
    if (!isDenseArray(row.angles) || row.angles.length !== 3 || !row.angles.every(positiveAngle)) return false;
    const total = row.angles.reduce((sum, angle) => sum + angle, 0);
    if (row.angleSum !== total) return false;
    return total !== 180 ? row.solutionCount === 0 && row.equilateralSides === null
        : row.solutionCount === 'many' && row.angles.every(angle => angle === 60)
            && isDenseArray(row.equilateralSides) && row.equilateralSides.length === 2
            && row.equilateralSides.every(positiveMeasure) && row.equilateralSides[0] !== row.equilateralSides[1];
}

function provesSsa(row: Record<string, unknown>): boolean {
    if (row.angleA !== 30 || !positiveMeasure(row.ac) || row.ac % 2 !== 0 || !positiveMeasure(row.bc) || !isDenseArray(row.intersections)) return false;
    const expected = exactSsaIntersections(row.ac, row.bc);
    const candidates: readonly unknown[] = row.intersections;
    return row.altitude === expected.altitude && row.footDistanceSquared === expected.footDistanceSquared
        && row.intersectionOffsetSquared === expected.intersectionOffsetSquared && row.excludedPoint === expected.excludedPoint
        && row.solutionCount === expected.solutionCount && candidates.length === expected.intersections.length
        && expected.intersections.every((kind: TriangleSsaIntersection, index) => candidates[index] === kind);
}

function isCase(value: unknown): value is TriangleDeterminationCase {
    if (!isRecord(value)) return false;
    switch (value.kind) {
        case 'sss': return isSideTriple(value);
        case 'aaa': return isAngleTriple(value);
        case 'sas': return value.solutionCount === 1 && positiveMeasure(value.ab) && positiveMeasure(value.ac) && positiveAngle(value.angleA);
        case 'asa': return value.solutionCount === 1 && positiveMeasure(value.bc) && positiveAngle(value.angleB)
            && positiveAngle(value.angleC) && value.angleB + value.angleC < 180;
        case 'aas': return value.solutionCount === 1 && positiveMeasure(value.ab) && positiveAngle(value.angleB)
            && positiveAngle(value.angleC) && positiveAngle(value.angleA) && value.angleB + value.angleC + value.angleA === 180;
        case 'ssa': return provesSsa(value);
        default: return false;
    }
}

export function isConstrainedTriangleClassificationProblem(value: unknown): value is ConstrainedTriangleClassificationProblem {
    if (!isRecord(value) || value.kind !== 'constrained-figure' || value.profile !== 'triangle-classification'
        || !isDenseArray(value.cases) || !value.cases.every(isCase)) return false;
    const {cases, criterion} = value;
    if (!cases.every(row => row.kind === criterion)) return false;
    return criterion === 'sss' ? cases.length === 2 && cases.filter(row => row.solutionCount === 1).length === 1 : cases.length === 1;
}
