import type {DimensionedSolidModelProblem} from '../../../types/dimensioned-solid-model.ts';
import {isDimensionedSolidModelProblem} from '../../../types/problem-guards/dimensioned-solid-model.ts';
import {ViewValidationError} from '../../helpers/validation.ts';

export type ObliquePoint = Readonly<{x: number; y: number}>;
type FramePoint = ObliquePoint & Readonly<{id: string; depth: number}>;
type DepthScale = 0.5 | 1;
type RecedingDirection = Readonly<{run: number; rise: number}>;
type RecedingRay = RecedingDirection & Readonly<{depthScale: DepthScale}>;
const upward: readonly RecedingDirection[] = [{run: 3, rise: 4}, {run: -3, rise: 4}, {run: 4, rise: 3}, {run: -4, rise: 3}];
const downward = upward.map(({run, rise}) => ({run, rise: -rise}));
const tolerance = 1e-8;

function onScreen(point: ObliquePoint, depth: number, ray: RecedingRay): ObliquePoint {
    const length = depth * ray.depthScale / 5;
    return {x: point.x + length * ray.run, y: point.y + length * ray.rise};
}

function signedArea(cycle: readonly string[], points: ReadonlyMap<string, ObliquePoint>): number {
    return cycle.reduce((sum, id, index) => {
        const a = points.get(id)!, b = points.get(cycle[(index + 1) % cycle.length]!)!;
        return sum + a.x * b.y - a.y * b.x;
    }, 0) / 2;
}

export function prepareObliqueSolid(data: DimensionedSolidModelProblem, seed: number, viewId: string) {
    if (!isDimensionedSolidModelProblem(data)) throw new ViewValidationError(viewId, 'Expected a dimensioned prism or pyramid.');
    const {faces, edges} = data.solid;
    const front = faces.find(face => face.vertexIds.includes('A') && face.vertexIds.includes('B') &&
        !data.baseFaceIds.includes(face.faceId));
    if (!front) throw new ViewValidationError(viewId, 'Expected a front face through A and B.');
    const source = data.solid.vertices.map(({vertexId, point: {x, y, z}}) => ({
        id: vertexId, x: x.numerator / x.denominator, y: y.numerator / y.denominator, z: z.numerator / z.denominator
    }));
    const frontTip = source.find(point => front.vertexIds.includes(point.id) && point.id !== 'A' && point.id !== 'B')!;
    const side = Math.hypot(frontTip.y, frontTip.z);
    const up = {y: frontTip.y / side, z: frontTip.z / side};
    // A–B is the horizontal unit axis. Rotate the yz frame to put the actual front face at depth zero.
    const local: readonly FramePoint[] = source.map(({id, x, y, z}) => ({
        id, x, y: y * up.y + z * up.z, depth: front.vertexIds.includes(id) ? 0 : y * up.z - z * up.y
    }));
    if (!(side > 0) || local.some(point => !front.vertexIds.includes(point.id) && !(point.depth > tolerance))) {
        throw new ViewValidationError(viewId, 'Expected the other vertices behind the chosen front face.');
    }

    const viewsIn = (directions: readonly RecedingDirection[], depthScale: DepthScale) => directions.flatMap(direction => {
        const ray = {...direction, depthScale};
        const points = new Map(local.map(point => [point.id, onScreen(point, point.depth, ray)]));
        const areas = faces.map(face => signedArea(face.vertexIds, points));
        const coords = [...points.values()];
        const cornerClearance = Math.min(...coords.flatMap((point, index) => coords.slice(index + 1)
            .map(other => Math.hypot(point.x - other.x, point.y - other.y))));
        if (cornerClearance <= tolerance || areas.some(area => Math.abs(area) <= tolerance)) return [];
        const projectedFaces = faces.map((face, index) => ({...face, visible: areas[index]! > 0}));
        const visible = new Set(projectedFaces.filter(face => face.visible).map(face => face.faceId));
        const projectedEdges = edges.map(edge => ({...edge, visible: edge.incidences.some(pair => visible.has(pair.faceId))}));
        if (projectedEdges.every(edge => edge.visible)) return [];
        return [{ray, points, faces: projectedFaces, edges: projectedEdges, cornerClearance}];
    });
    // Prefer the familiar half-depth projection. Shallow pyramids occasionally need full depth to expose hidden edges.
    const halfUp = viewsIn(upward, 0.5);
    const half = halfUp.length > 0 ? halfUp : viewsIn(downward, 0.5);
    const choices = half.length > 0 ? half : viewsIn([...upward, ...downward], 1);
    if (choices.length === 0) throw new ViewValidationError(viewId, 'Expected distinct vertices, visible edges and hidden edges.');

    // Nearby projected vertices are hard to distinguish. Keep the more readable of the valid rays.
    const bestClearance = Math.max(...choices.map(choice => choice.cornerClearance));
    const readable = choices.filter(choice => choice.cornerClearance >= 0.9 * bestClearance);
    const {ray, points, faces: projectedFaces, edges: projectedEdges} = readable[(seed >>> 0) % readable.length]!;
    const offFront = local.flatMap(point => {
        if (point.depth === 0) return [];
        const coincident = local.find(other => other.depth === 0 &&
            Math.hypot(point.x - other.x, point.y - other.y) <= tolerance);
        return [{...point, startId: coincident?.id ?? `F(${point.id})`, separate: !coincident}];
    });
    if (offFront.some(point => Math.abs(point.depth - offFront[0]!.depth) > tolerance)) {
        throw new ViewValidationError(viewId, 'Expected one shared depth for the rear vertices.');
    }
    return {
        data, front, ray, points, faces: projectedFaces, edges: projectedEdges, local, offFront,
        vertical: onScreen({x: 0, y: up.z}, -up.y, ray)
    };
}

export type ObliqueSolidProjection = ReturnType<typeof prepareObliqueSolid>;
