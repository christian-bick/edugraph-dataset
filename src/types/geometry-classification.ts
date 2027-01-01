import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';

export const classifiedAngleOpenings = [
    [35, 55, 70], [90], [110, 125, 150], [180], [210, 235, 265, 290, 320]
] as const;
export type ClassifiedAngleMeasure = typeof classifiedAngleOpenings[number][number];

export type GeometryClassificationPoint = readonly [number, number];
type ThreeSides = readonly [number, number, number];
export type TriangleSideAngleAttributesProblem = Readonly<{
    kind: 'triangle-side-angle-attributes';
    /** Squared lengths of AB, BC and CA. */
    squaredSides: ThreeSides;
    rotationDegrees: number;
}>;

export function triangleClasses({squaredSides}: TriangleSideAngleAttributesProblem) {
    const [smallest, middle, largest] = [...squaredSides].sort((a, b) => a - b) as [number, number, number];
    const difference = smallest + middle - largest;
    return {
        sideClass: smallest === largest ? 'equilateral' : smallest === middle || middle === largest ? 'isosceles' : 'scalene',
        angleClass: difference === 0 ? 'right' : difference < 0 ? 'obtuse' : 'acute',
        largestAngleVertex: (squaredSides.indexOf(largest) + 2) % 3
    } as const;
}

export function isTriangleSideAngleAttributesProblem(value: unknown): value is TriangleSideAngleAttributesProblem {
    if (!isRecord(value) || value.kind !== 'triangle-side-angle-attributes') return false;
    const {squaredSides, rotationDegrees} = value;
    if (!isDenseArray(squaredSides) || squaredSides.length !== 3
        || !squaredSides.every((side): side is number => isSafeInteger(side) && side > 0 && side <= 400)
        || !isSafeInteger(rotationDegrees) || rotationDegrees < 0 || rotationDegrees >= 360) return false;
    const [a, b, c] = [...squaredSides].sort((x, y) => x - y) as [number, number, number];
    const difference = c - a - b;
    return difference < 0 || difference ** 2 < 4 * a * b;
}

export type QuadrilateralSideRelationsProblem = Readonly<{
    kind: 'quadrilateral-side-relations';
    vertices: readonly [GeometryClassificationPoint, GeometryClassificationPoint, GeometryClassificationPoint, GeometryClassificationPoint];
}>;

const vector = (start: GeometryClassificationPoint, end: GeometryClassificationPoint) =>
    [end[0] - start[0], end[1] - start[1]] as const;
const cross = (a: GeometryClassificationPoint, b: GeometryClassificationPoint) => a[0] * b[1] - a[1] * b[0];
const squaredLength = ([x, y]: GeometryClassificationPoint) => x * x + y * y;
const edgeVectors = (vertices: QuadrilateralSideRelationsProblem['vertices']) =>
    vertices.map((start, index) => vector(start, vertices[(index + 1) % 4]!));

export function quadrilateralSideRelations({vertices}: QuadrilateralSideRelationsProblem) {
    const [ab, bc, cd, da] = edgeVectors(vertices) as [GeometryClassificationPoint, GeometryClassificationPoint,
        GeometryClassificationPoint, GeometryClassificationPoint];
    const lengths = [ab, bc, cd, da].map(squaredLength);
    const parallel = [cross(ab, cd) === 0, cross(bc, da) === 0] as const;
    const kiteAtFirst = lengths[0] === lengths[3] && lengths[1] === lengths[2] && lengths[0] !== lengths[1];
    const kiteAtSecond = lengths[0] === lengths[1] && lengths[2] === lengths[3] && lengths[0] !== lengths[2];
    return {parallel, kitePairing: kiteAtFirst ? [0, 1, 1, 0] as const : kiteAtSecond ? [0, 0, 1, 1] as const : null};
}

export function isQuadrilateralSideRelationsProblem(value: unknown): value is QuadrilateralSideRelationsProblem {
    if (!isRecord(value) || value.kind !== 'quadrilateral-side-relations') return false;
    const {vertices} = value;
    if (!isDenseArray(vertices) || vertices.length !== 4
        || !vertices.every(vertex => isDenseArray(vertex) && vertex.length === 2
            && vertex.every(coordinate => isSafeInteger(coordinate) && Math.abs(coordinate) <= 100))) return false;
    const points = vertices as unknown as QuadrilateralSideRelationsProblem['vertices'];
    const directions = edgeVectors(points);
    const turns = directions.map((edge, index) => Math.sign(cross(edge, directions[(index + 1) % 4]!)));
    if (!turns.every(turn => turn !== 0 && turn === turns[0])) return false;
    const {parallel, kitePairing} = quadrilateralSideRelations({kind: 'quadrilateral-side-relations', vertices: points});
    return parallel.some(Boolean) || kitePairing !== null;
}

export type SolidFamily = 'prism' | 'pyramid' | 'cylinder' | 'cone' | 'sphere';
export type SolidFamilyShape = Readonly<{
    radius: number;
    tiltDegrees: number;
}> & Readonly<
    | {family: 'prism' | 'pyramid'; height: number; baseSides: 3 | 4 | 5; baseRotationDegrees: number}
    | {family: 'cylinder' | 'cone'; height: number}
    | {family: 'sphere'}
>;
export type SolidFamilyAttributesProblem = Readonly<{
    kind: 'solid-family-attributes';
    solids: readonly [SolidFamilyShape, SolidFamilyShape, SolidFamilyShape];
}>;

function isSolidFamilyShape(value: unknown): value is SolidFamilyShape {
    if (!isRecord(value)) return false;
    const {family, radius, height, tiltDegrees, baseSides, baseRotationDegrees} = value;
    if (!isSafeInteger(radius) || radius < 20 || radius > 40 || !isSafeInteger(tiltDegrees)
        || Math.abs(tiltDegrees) < 12 || Math.abs(tiltDegrees) > 40) return false;
    if (family === 'sphere') return height === undefined && baseSides === undefined && baseRotationDegrees === undefined;
    if (!isSafeInteger(height) || height < 55 || height > 92) return false;
    if (family === 'cylinder' || family === 'cone') return baseSides === undefined && baseRotationDegrees === undefined;
    return (family === 'prism' || family === 'pyramid') && (baseSides === 3 || baseSides === 4 || baseSides === 5)
        && isSafeInteger(baseRotationDegrees) && baseRotationDegrees >= 0 && baseRotationDegrees < 360;
}

export function isSolidFamilyAttributesProblem(value: unknown): value is SolidFamilyAttributesProblem {
    if (!isRecord(value) || value.kind !== 'solid-family-attributes') return false;
    const {solids} = value;
    if (!isDenseArray(solids) || solids.length !== 3 || !solids.every(isSolidFamilyShape)) return false;
    return new Set(solids.map(solid => solid.family)).size === 2
        && new Set(solids.map(solid => solid.radius)).size === 3
        && solids.some(solid => solid.tiltDegrees > 0) && solids.some(solid => solid.tiltDegrees < 0);
}
