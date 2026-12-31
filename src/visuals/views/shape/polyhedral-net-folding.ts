import {random} from '../../../lib/random.ts';
import type {NetFaceEdge, NetPoint2, NetSolidEdge, PolyhedralNetProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';

export type MarkedNetSeam = Readonly<{
    sourceEdge: NetSolidEdge;
    marked: NetFaceEdge;
    mate: NetFaceEdge;
}>;

const samePoint = (first: NetPoint2, second: NetPoint2) =>
    first.x.numerator === second.x.numerator && first.x.denominator === second.x.denominator
    && first.y.numerator === second.y.numerator && first.y.denominator === second.y.denominator;

/** Source face ordering gives stable marks even when the planar copies appear in a different order. */
export function foldFaceMark(data: PolyhedralNetProblem, faceId: string): string {
    return String.fromCharCode(65 + data.solid.faces.findIndex(face => face.faceId === faceId));
}

/** A rectangular prism net always has seven cut seams. */
export function chooseMarkedNetSeamSlot(): number {
    return Math.floor(random() * 7);
}

/** Project a cut seam already paired by the exact fold proof, without guessing from the drawing. */
export function selectMarkedNetSeam(data: PolyhedralNetProblem, slot: number): MarkedNetSeam {
    const candidates = data.net.cutSeams.flatMap(({solidEdgeId, incidences: [marked, mate]}) => {
        const sourceEdge = data.solid.edges.find(edge => edge.edgeId === solidEdgeId)!;
        const first = data.net.faces.find(face => face.faceId === marked.faceId)!;
        const second = data.net.faces.find(face => face.faceId === mate.faceId)!;
        const [start, end] = sourceEdge.vertexIds;
        const firstStart = first.vertices.find(vertex => vertex.solidVertexId === start)!.point;
        const firstEnd = first.vertices.find(vertex => vertex.solidVertexId === end)!.point;
        const secondStart = second.vertices.find(vertex => vertex.solidVertexId === start)!.point;
        const secondEnd = second.vertices.find(vertex => vertex.solidVertexId === end)!.point;
        const copiesCoincide = samePoint(firstStart, secondStart) && samePoint(firstEnd, secondEnd)
            || samePoint(firstStart, secondEnd) && samePoint(firstEnd, secondStart);
        return copiesCoincide ? [] : [{sourceEdge, marked, mate}];
    });
    const chosen = candidates[slot % candidates.length];
    if (!chosen) throw new ViewValidationError('solid-net-fold-prediction', 'The net needs a cut seam with separate edge copies.');
    return chosen;
}
