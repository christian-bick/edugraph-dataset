import type {AlgebraicScalar, SectionBoundaryProof, SectionCoordinate, SectionCuttingPlane, SectionDimensions, SectionEdgeCrossing,
    SectionOrientation, SectionPolyhedron, SectionShape, SectionSolid, SolidPlaneSectionProblem} from '../problems.ts';
import {addAffineScalars as add, compareAffineScalars as compare, divideAffineScalars as divide, equalAffineScalars as equal,
    multiplyAffineScalars as multiply, subtractAffineScalars as subtract} from './algebra-affine.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord} from './values.ts';

const zero = {numerator: 0, denominator: 1}, two = {numerator: 2, denominator: 1};
const axes = ['x', 'y', 'z'] as const;
type Axis = typeof axes[number];
const point = (x: AlgebraicScalar, y: AlgebraicScalar, z: AlgebraicScalar): SectionCoordinate => ({x, y, z});
const edgesOf = (faces: readonly (readonly number[])[]): SectionPolyhedron['edges'] => {
    const edges = new Map<string, readonly [number, number]>();
    for (const face of faces) for (const [index, first] of face.entries()) {
        const second = face[(index + 1) % face.length]!;
        const edge = [Math.min(first, second), Math.max(first, second)] as const;
        edges.set(edge.join(':'), edge);
    }
    return [...edges.values()];
};
const dot = (a: SectionCoordinate, b: SectionCoordinate): AlgebraicScalar =>
    add(add(multiply(a.x, b.x), multiply(a.y, b.y)), multiply(a.z, b.z));
const minus = (a: SectionCoordinate, b: SectionCoordinate): SectionCoordinate =>
    point(subtract(a.x, b.x), subtract(a.y, b.y), subtract(a.z, b.z));
const cross = (a: SectionCoordinate, b: SectionCoordinate): SectionCoordinate => point(
    subtract(multiply(a.y, b.z), multiply(a.z, b.y)),
    subtract(multiply(a.z, b.x), multiply(a.x, b.z)),
    subtract(multiply(a.x, b.y), multiply(a.y, b.x))
);
const offset = (plane: SectionCuttingPlane, p: SectionCoordinate): AlgebraicScalar => subtract(dot(plane.normal, p), plane.constant);
const interpolate = (a: SectionCoordinate, b: SectionCoordinate, t: AlgebraicScalar): SectionCoordinate => {
    const d = minus(b, a);
    return point(add(a.x, multiply(t, d.x)), add(a.y, multiply(t, d.y)), add(a.z, multiply(t, d.z)));
};

/** The base is rectangular in z=0; a pyramid apex lies directly above its exact center. */
export function sectionPolyhedron(solid: SectionSolid, {width, depth, height}: SectionDimensions): SectionPolyhedron {
    const base = (z: AlgebraicScalar) => [point(zero, zero, z), point(width, zero, z), point(width, depth, z), point(zero, depth, z)];
    const faces = solid === 'rectangular-prism'
        ? [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
        : [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]];
    const top = solid === 'rectangular-prism' ? base(height) : [point(divide(width, two), divide(depth, two), height)];
    return {vertices: [...base(zero), ...top], edges: edgesOf(faces), faces};
}

function classify(points: readonly SectionCoordinate[]): SectionShape | undefined {
    if (points.length === 3) return 'triangle';
    if (points.length !== 4) return undefined;
    const sides = points.map((p, index) => minus(points[(index + 1) % points.length]!, p));
    if (sides.every((side, index) => dot(side, sides[(index + 1) % sides.length]!).numerator === 0)) return 'rectangle';
    const parallel = (a: SectionCoordinate, b: SectionCoordinate) => {
        const product = cross(a, b);
        return axes.every(axis => product[axis].numerator === 0);
    };
    if (parallel(sides[0]!, sides[2]!) !== parallel(sides[1]!, sides[3]!)) return 'trapezoid';
    return undefined;
}

/** Strict edge crossings and the two crossings of each cut face define one boundary cycle. */
export function proveSection(solid: SectionPolyhedron, plane: SectionCuttingPlane): SectionBoundaryProof | undefined {
    const signed = solid.vertices.map(vertex => offset(plane, vertex));
    if (signed.some(value => value.numerator === 0)) return undefined;
    const crossings: SectionEdgeCrossing[] = solid.edges.flatMap(([a, b], edge) => {
        const left = signed[a]!, right = signed[b]!;
        if ((left.numerator < 0) === (right.numerator < 0)) return [];
        const parameter = divide(left, subtract(left, right));
        return [{edge, parameter, point: interpolate(solid.vertices[a]!, solid.vertices[b]!, parameter)}];
    });
    if (crossings.length < 3) return undefined;
    const neighbors = crossings.map((): number[] => []);
    for (const face of solid.faces) {
        const eligible = crossings.flatMap(({edge}, index) => solid.edges[edge]!.every(vertex => face.includes(vertex)) ? [index] : []);
        if (eligible.length === 0) continue;
        if (eligible.length !== 2) return undefined;
        const [first, second] = eligible as [number, number];
        neighbors[first]!.push(second);
        neighbors[second]!.push(first);
    }
    if (neighbors.some(adjacent => new Set(adjacent).size !== 2)) return undefined;
    const boundary = [0];
    while (boundary.length < crossings.length) {
        const current = boundary.at(-1)!;
        const next = neighbors[current]!.find(index => index !== boundary.at(-2));
        if (next === undefined || boundary.includes(next)) return undefined;
        boundary.push(next);
    }
    if (!neighbors[boundary.at(-1)!]!.includes(0)) return undefined;
    const shape = classify(boundary.map(index => crossings[index]!.point));
    return shape ? {crossings, boundary, shape} : undefined;
}

export function planeSheet(plane: SectionCuttingPlane, bounds: Record<Axis, readonly [AlgebraicScalar, AlgebraicScalar]>):
    SolidPlaneSectionProblem['sheet'] | undefined {
    const activeAxis = axes.find(axis => plane.normal[axis].numerator !== 0);
    if (!activeAxis) return undefined;
    const pivot: Axis = activeAxis;
    const [u, v] = axes.filter(axis => axis !== pivot) as [Axis, Axis];
    function corner(i: 0 | 1, j: 0 | 1): SectionCoordinate {
        const first = bounds[u][i], second = bounds[v][j];
        const remainder = subtract(plane.constant, add(multiply(first, plane.normal[u]), multiply(second, plane.normal[v])));
        return {[u]: first, [v]: second, [pivot]: divide(remainder, plane.normal[pivot])} as SectionCoordinate;
    }
    return [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
}

function fitsSheet(sheet: SolidPlaneSectionProblem['sheet'], plane: SectionCuttingPlane, section: SectionBoundaryProof): boolean {
    if (sheet.some(corner => offset(plane, corner).numerator !== 0)) return false;
    const pivot = axes.find(axis => plane.normal[axis].numerator !== 0);
    if (!pivot) return false;
    const [u, v] = axes.filter(axis => axis !== pivot) as [Axis, Axis];
    const [start, second, diagonal, fourth] = sheet;
    return compare(start[u], diagonal[u]) < 0 && compare(start[v], diagonal[v]) < 0
        && equal(second[u], diagonal[u]) && equal(second[v], start[v]) && equal(fourth[u], start[u]) && equal(fourth[v], diagonal[v])
        && section.crossings.every(({point: p}) => compare(p[u], start[u]) > 0 && compare(p[u], diagonal[u]) < 0
            && compare(p[v], start[v]) > 0 && compare(p[v], diagonal[v]) < 0);
}

const positive = (value: unknown): value is AlgebraicScalar => isCanonicalSignedRational(value) && value.numerator > 0;
const isPoint = (value: unknown): value is SectionCoordinate => isRecord(value) && axes.every(axis => isCanonicalSignedRational(value[axis]));
function orientation({normal}: SectionCuttingPlane): SectionOrientation | undefined {
    const horizontalComponents = normal.x.numerator !== 0 || normal.y.numerator !== 0;
    if (normal.z.numerator === 0) return horizontalComponents ? 'vertical' : undefined;
    return horizontalComponents ? 'slanted' : 'horizontal';
}

export function isSolidPlaneSectionProblem(value: unknown): value is SolidPlaneSectionProblem {
    if (!isRecord(value) || value.kind !== 'solid-plane-sections' || (value.solid !== 'rectangular-prism' && value.solid !== 'rectangular-pyramid')
        || !isRecord(value.dimensions) || !positive(value.dimensions.width) || !positive(value.dimensions.depth) || !positive(value.dimensions.height)
        || !isRecord(value.plane) || !isPoint(value.plane.normal) || !isCanonicalSignedRational(value.plane.constant)
        || !isDenseArray(value.sheet) || value.sheet.length !== 4 || !value.sheet.every(isPoint)) return false;
    const {width, depth, height} = value.dimensions;
    const plane = {normal: value.plane.normal, constant: value.plane.constant};
    try {
        const geometry = sectionPolyhedron(value.solid, {width, depth, height});
        if (!sameStatementEvidence(geometry, value.geometry) || !orientation(plane) || orientation(plane) !== value.orientation) return false;
        const section = proveSection(geometry, plane);
        return !!section && sameStatementEvidence(section, value.section)
            && fitsSheet(value.sheet as unknown as SolidPlaneSectionProblem['sheet'], plane, section);
    } catch {
        return false;
    }
}
