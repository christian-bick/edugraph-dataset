import {isRecord as record, isTrimmedNonemptyString as text, isSafeInteger as integer} from '../../types/problem-guards/values.ts';
import type {PolyhedralNetProblem, NetFaceEdge, NetPoint3, NetFaceFold, NetProperRotation, NetSolidEdge} from '../../types/problems.ts';
import {type NetFaceGeometry, require, type V3, scalar, type Source, p2, v2sub, v3sub, cross2, sign,
    scale, div, zero, one, equal, dot, cross, validFold, type PolyhedralNetGeometry, checked,
    readSource, readFaces, dense, incidenceKey, netTopology,
    buildNetFaceMeasure as buildNetFaceMeasureExact} from '../../types/problem-guards/polyhedral-net-geometry.ts';
import {withGeneratorValidation} from '../validated-calculation.ts';

export type PolyhedralNetGeometryInput = Readonly<{
    solidKind: PolyhedralNetProblem['solidKind'];
    solid: Readonly<{vertices: PolyhedralNetProblem['solid']['vertices']; faces: PolyhedralNetProblem['solid']['faces']}>;
    planarFaces: readonly [NetFaceGeometry, ...NetFaceGeometry[]];
    hingeEdges: readonly [NetFaceEdge, ...NetFaceEdge[]];
}>;
const tuple = <T>(rows: readonly T[]): readonly [T, ...T[]] => {const [first, ...rest] = rows; require(first !== undefined); return [first, ...rest];};
const stored3 = (a: V3): NetPoint3 => ({x: scalar(a[0]), y: scalar(a[1]), z: scalar(a[2])});
function deriveFold(face: NetFaceGeometry, source: Source): NetFaceFold {
    const [a, b, c] = face.vertices, pa = p2(a.point), db = v2sub(p2(b.point), pa), dc = v2sub(p2(c.point), pa);
    const A = source.vertices.get(a.solidVertexId)!, B = v3sub(source.vertices.get(b.solidVertexId)!, A), C = v3sub(source.vertices.get(c.solidVertexId)!, A), determinant = cross2(db, dc);
    require(sign(determinant) !== 0);
    const col1 = scale(v3sub(scale(B, dc[1]), scale(C, db[1])), div(one, determinant));
    const col2 = scale(v3sub(scale(C, db[0]), scale(B, dc[0])), div(one, determinant));
    require(equal(dot(col1, col1), one) && equal(dot(col2, col2), one) && equal(dot(col1, col2), zero), 'Named source/net faces must be congruent.');
    const col3 = cross(col1, col2), translation = v3sub(v3sub(A, scale(col1, pa[0])), scale(col2, pa[1]));
    const rotation: NetProperRotation = [[scalar(col1[0]), scalar(col2[0]), scalar(col3[0])], [scalar(col1[1]), scalar(col2[1]), scalar(col3[1])], [scalar(col1[2]), scalar(col2[2]), scalar(col3[2])]];
    const fold = {faceId: face.faceId, rotation, translation: stored3(translation)};
    require(validFold(fold, face, source)); return fold;
}

export const buildPolyhedralNetGeometry = withGeneratorValidation('polyhedral-nets', function (input: PolyhedralNetGeometryInput): PolyhedralNetGeometry {
    return checked(() => {
        require(record(input)); const source = readSource(input.solidKind, input.solid), faces = readFaces(input.planarFaces, source);
        const edges: NetSolidEdge[] = [...source.edges.values()].map((e, index) => ({edgeId: `edge-${index}`, vertexIds: [...e.ids], incidences: [e.incidences[0]!, e.incidences[1]!], lengthSquared: scalar(e.square)}));
        require(dense(input.hingeEdges, faces.length - 1)); const chosen = new Set<string>();
        for (const incidence of input.hingeEdges) {require(record(incidence) && text(incidence.faceId) && integer(incidence.edgeIndex)); const edge = edges.find(e => e.incidences.some(i => incidenceKey(i) === incidenceKey(incidence))); require(edge && !chosen.has(edge.edgeId)); chosen.add(edge.edgeId);}
        const pair = (edge: NetSolidEdge) => ({solidEdgeId: edge.edgeId, incidences: edge.incidences});
        const hinges = edges.filter(e => chosen.has(e.edgeId)).map(pair), cuts = edges.filter(e => !chosen.has(e.edgeId)).map(pair);
        netTopology(hinges, cuts, edges, faces);
        return {solidKind: input.solidKind, solid: {vertices: tuple([...source.vertices].map(([vertexId, point]) => ({vertexId, point: stored3(point)}))), faces: tuple(source.faces.map(f => f.face)), edges: tuple(edges)},
            net: {faces: tuple(faces), hinges: tuple(hinges), cutSeams: tuple(cuts), folds: tuple(faces.map(face => deriveFold(face, source)))}};
    });
});

export type {NetFaceGeometry} from '../../types/problem-guards/polyhedral-net-geometry.ts';
export type {PolyhedralNetGeometry} from '../../types/problem-guards/polyhedral-net-geometry.ts';
export {isPolyhedralNetGeometry} from '../../types/problem-guards/polyhedral-net-geometry.ts';
export const buildNetFaceMeasure = withGeneratorValidation('polyhedral-nets', buildNetFaceMeasureExact);
