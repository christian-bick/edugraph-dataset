import type {TriangleLatticePoint} from '../plane-model-parts.ts';
import {triangleLatticeCenter, triangleLatticeNeighbors} from '../plane-model-parts.ts';
import type {NetFaceEdge, UnitCubeCell} from '../problems.ts';
import type {ShapeModelDissectionProblem} from '../shape-model-dissection.ts';
import {isPolyhedralNetProblem} from './polyhedral-net.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const models = ['tiles', 'cubes', 'boundary'] as const;
const axes = ['column', 'row', 'layer'] as const;

function isPoint(value: unknown): value is TriangleLatticePoint {
    return isDenseArray(value) && value.length === 2 && value.every(isSafeInteger);
}

function samePoint(value: unknown, expected: TriangleLatticePoint): boolean {
    return isPoint(value) && value[0] === expected[0] && value[1] === expected[1];
}

function validTiles(value: Record<string, unknown>, contact: Record<string, unknown>): boolean {
    const {tiles, boundary} = value;
    if (!isDenseArray(tiles) || ![2, 3, 6].includes(tiles.length) || !isDenseArray(boundary)) return false;
    const first = tiles[0];
    if (!isDenseArray(first) || first.length !== 3) return false;
    const start = triangleLatticeNeighbors.findIndex(point => samePoint(first[1], point));
    if (start < 0) return false;

    const rim = Array.from({length: tiles.length + 1}, (_, index) =>
        triangleLatticeNeighbors[(start + index) % triangleLatticeNeighbors.length]!);
    const outline = tiles.length === 6 ? rim.slice(0, -1) : [triangleLatticeCenter, ...rim];
    if (boundary.length !== outline.length || !boundary.every((point, index) => samePoint(point, outline[index]!))) return false;
    if (!tiles.every((tile, index) => isDenseArray(tile) && tile.length === 3 && samePoint(tile[0], triangleLatticeCenter)
        && samePoint(tile[1], rim[index]!) && samePoint(tile[2], rim[index + 1]!))) return false;

    const {tileIndices, edge} = contact;
    if (!isDenseArray(tileIndices) || tileIndices.length !== 2 || !isDenseArray(edge) || edge.length !== 2) return false;
    const [a, b] = tileIndices;
    if (!isSafeInteger(a) || !isSafeInteger(b) || a < 0 || b < 0 || a >= tiles.length || b >= tiles.length || a === b) return false;
    const firstTile = [triangleLatticeCenter, rim[a]!, rim[a + 1]!];
    const secondTile = [triangleLatticeCenter, rim[b]!, rim[b + 1]!];
    const shared = firstTile.filter(point => secondTile.some(other => samePoint(other, point)));
    return shared.length === 2 && shared.every(point => edge.some(endpoint => samePoint(endpoint, point)));
}

function validCell(value: unknown, side: number): value is UnitCubeCell {
    if (!isRecord(value)) return false;
    return axes.every(axis => {
        const coordinate = value[axis];
        return isSafeInteger(coordinate) && coordinate >= 0 && coordinate < side;
    });
}

function validCubes(value: Record<string, unknown>, contact: Record<string, unknown>): boolean {
    const {side, occupiedCells} = value;
    if ((side !== 2 && side !== 3) || !isDenseArray(occupiedCells) || occupiedCells.length !== side ** 3) return false;
    if (!occupiedCells.every((cell, index) => validCell(cell, side) && cell.column === index % side
        && cell.row === Math.floor(index / side) % side && cell.layer === Math.floor(index / (side * side)))) return false;

    const {cells, axis} = contact;
    if (!isDenseArray(cells) || cells.length !== 2 || !axes.some(candidate => candidate === axis)) return false;
    const [first, second] = cells;
    return validCell(first, side) && validCell(second, side)
        && axes.every(candidate => second[candidate] - first[candidate] === (candidate === axis ? 1 : 0));
}

function sameIncidence(value: unknown, expected: NetFaceEdge): boolean {
    return isRecord(value) && value.faceId === expected.faceId && value.edgeIndex === expected.edgeIndex;
}

const validBound = (value: unknown): value is number => isSafeInteger(value) && value >= 1 && value <= 12;

function validBoundary(value: Record<string, unknown>): boolean {
    const {bounds, polyhedron, faceContact, stickJoint} = value;
    if (!isRecord(bounds) || !isPolyhedralNetProblem(polyhedron) || polyhedron.solidKind !== 'rectangular-prism'
        || polyhedron.surfaceAdditivity.length !== 0 || !isRecord(faceContact) || !isRecord(stickJoint)) return false;
    const {columns, rows, layers} = bounds;
    if (!validBound(columns) || !validBound(rows) || !validBound(layers)
        || !polyhedron.solid.vertices.every(({point: {x, y, z}}) =>
            x.denominator === 1 && (x.numerator === 0 || x.numerator === columns)
            && y.denominator === 1 && (y.numerator === 0 || y.numerator === rows)
            && z.denominator === 1 && (z.numerator === 0 || z.numerator === layers))) return false;

    const {incidences, solidEdgeId} = faceContact;
    const seam = polyhedron.net.cutSeams.find(edge => edge.solidEdgeId === solidEdgeId);
    if (!seam || !isDenseArray(incidences) || incidences.length !== 2
        || !seam.incidences.every(expected => incidences.some(incidence => sameIncidence(incidence, expected)))) return false;

    const {vertexId, edgeIds} = stickJoint;
    if (typeof vertexId !== 'string' || !isDenseArray(edgeIds) || edgeIds.length !== 3 || new Set(edgeIds).size !== 3) return false;
    const incident = polyhedron.solid.edges.filter(edge => edge.vertexIds.includes(vertexId));
    return incident.length === 3 && incident.every(edge => edgeIds.includes(edge.edgeId));
}

export function isShapeModelDissectionProblem(value: unknown): value is ShapeModelDissectionProblem {
    if (!isRecord(value) || value.kind !== 'shape-model-dissection' || !models.some(model => model === value.model)) return false;
    if (value.model === 'boundary') return validBoundary(value);
    const {contact} = value;
    if (!isRecord(contact)) return false;
    return value.model === 'tiles' ? validTiles(value, contact) : validCubes(value, contact);
}
