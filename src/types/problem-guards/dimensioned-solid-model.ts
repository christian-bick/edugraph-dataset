import type {DimensionedSolid, DimensionedSolidKind, DimensionedSolidModelProblem} from '../dimensioned-solid-model.ts';
import type {NetSolidEdge} from '../problems.ts';
import {affineScalar, multiplyAffineScalars} from './algebra-affine.ts';
import {AlgebraEvidenceError} from './algebra-evidence-error.ts';
import {readSource, scalar} from './polyhedral-net-geometry.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord} from './values.ts';

export function dimensionedSolidEdges(solidKind: DimensionedSolidKind, solid: Omit<DimensionedSolid, 'edges'>): DimensionedSolid['edges'] {
    const source = readSource(solidKind, solid);
    const edges = Array.from(source.edges.values(), (edge, index): NetSolidEdge => ({
        edgeId: `edge-${index}`, vertexIds: edge.ids,
        incidences: [edge.incidences[0]!, edge.incidences[1]!], lengthSquared: scalar(edge.square)
    }));
    return [edges[0]!, ...edges.slice(1)];
}

const sameRational = (a: unknown, b: unknown) => isCanonicalSignedRational(a) && isCanonicalSignedRational(b)
    && a.numerator === b.numerator && a.denominator === b.denominator;

function sameEdge(actual: unknown, expected: NetSolidEdge): boolean {
    return isRecord(actual) && actual.edgeId === expected.edgeId
        && isDenseArray(actual.vertexIds) && actual.vertexIds.length === 2
        && actual.vertexIds.every((id, i) => id === expected.vertexIds[i])
        && isDenseArray(actual.incidences) && actual.incidences.length === 2
        && actual.incidences.every((pair, i) => isRecord(pair) && pair.faceId === expected.incidences[i]!.faceId && pair.edgeIndex === expected.incidences[i]!.edgeIndex)
        && sameRational(actual.lengthSquared, expected.lengthSquared);
}

function dimensionedSolidKind(kind: unknown): kind is DimensionedSolidKind {
    return kind === 'triangular-prism' || kind === 'rectangular-prism' || kind === 'triangular-pyramid' || kind === 'rectangular-pyramid';
}

export function isDimensionedSolidModelProblem(value: unknown): value is DimensionedSolidModelProblem {
    if (!isRecord(value) || value.kind !== 'dimensioned-solid-model' || value.unit !== 'centimeters'
        || !dimensionedSolidKind(value.solidKind) || !isRecord(value.solid) || !isRecord(value.elevation)
        || !isDenseArray(value.baseFaceIds) || !isCanonicalSignedRational(value.elevation.rise)
        || value.elevation.rise.numerator <= 0) return false;
    try {
        const solid = value.solid as DimensionedSolid;
        const expected = dimensionedSolidEdges(value.solidKind, solid);
        if (!isDenseArray(solid.edges) || solid.edges.length !== expected.length
            || !solid.edges.every((edge, index) => sameEdge(edge, expected[index]!))) return false;
        const prism = value.solidKind.endsWith('prism');
        const {rise} = value.elevation;
        const [bottomId, topId] = value.baseFaceIds;
        const bottom = solid.faces.find(face => face.faceId === bottomId);
        const top = solid.faces.find(face => face.faceId === topId);
        if (!bottom || prism !== (value.elevation.kind === 'parallel-base')) return false;
        const lower = solid.vertices.filter(vertex => bottom.vertexIds.includes(vertex.vertexId));
        const higher = solid.vertices.filter(vertex => !bottom.vertexIds.includes(vertex.vertexId));
        if (!lower.every(({point}) => point.z.numerator === 0 && point.x.numerator >= 0 && point.y.numerator >= 0)
            || !higher.every(({point}) => sameRational(point.z, rise))) return false;
        const a = lower.find(vertex => vertex.vertexId === 'A')?.point, b = lower.find(vertex => vertex.vertexId === 'B')?.point;
        if (!a || !b || a.x.numerator !== 0 || a.y.numerator !== 0 || b.x.numerator <= 0 || b.y.numerator !== 0) return false;
        const apex = value.elevation.vertexId;
        if (!prism) {
            if (value.elevation.kind !== 'apex' || value.baseFaceIds.length !== 1 || higher.length !== 1
                || higher[0]!.vertexId !== apex) return false;
            const {point} = higher[0]!;
            if (value.solidKind === 'triangular-pyramid') return point.x.numerator === 0 && point.y.numerator === 0;
            const opposite = lower.find(vertex => vertex.point.x.numerator > 0 && vertex.point.y.numerator > 0)?.point;
            if (!opposite) return false;
            const doubled = affineScalar(2n, 1n);
            return sameRational(multiplyAffineScalars(point.x, doubled), opposite.x)
                && sameRational(multiplyAffineScalars(point.y, doubled), opposite.y);
        }
        return value.baseFaceIds.length === 2 && !!top && top.vertexIds.length === higher.length
            && higher.every(({vertexId, point}) => top.vertexIds.includes(vertexId) && lower.some(vertex =>
                sameRational(point.x, vertex.point.x) && sameRational(point.y, vertex.point.y)));
    } catch (error) {
        if (error instanceof RangeError || error instanceof AlgebraEvidenceError) return false;
        throw error;
    }
}
