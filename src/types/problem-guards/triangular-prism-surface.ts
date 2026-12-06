import type {NetFaceMeasure, NetScalar, PolyhedralNetProblem} from '../problems.ts';
import {compareAffineScalars, equalAffineScalars} from './algebra-affine.ts';
import {isPolyhedralNetProblem} from './polyhedral-net.ts';

type Triangle = Extract<NetFaceMeasure, {kind: 'triangle'}>;
type Rectangle = Extract<NetFaceMeasure, {kind: 'rectangle'}>;

export type TriangularPrismSurfaceEvidence = Readonly<{
    data: PolyhedralNetProblem;
    end: Triangle;
    slant: NetScalar;
    length: NetScalar;
    ends: readonly Triangle[];
    sides: readonly Rectangle[];
}>;

/** Select supplied measurements only after checking the exact right-prism evidence. */
export function triangularPrismSurfaceEvidence(value: unknown): TriangularPrismSurfaceEvidence | undefined {
    if (!isPolyhedralNetProblem(value) || value.solidKind !== 'triangular-prism'
        || value.surfaceAdditivity.length !== value.solid.faces.length) return undefined;
    const measures = value.net.faces.map(face => face.measure);
    const ends = measures.filter(face => face.kind === 'triangle');
    const sides = measures.filter(face => face.kind === 'rectangle');
    const [end, other] = ends;
    if (!end || !other || ends.length !== 2 || sides.length !== 3
        || !equalAffineScalars(end.area, other.area)
        || ends.some(face => face.baseOffset.numerator !== 0 && !equalAffineScalars(face.baseOffset, face.base))) return undefined;

    // The catalog measures all three rectangles with a perimeter edge as base
    // and the common perpendicular prism axis as the adjacent edge.
    const [first, second, third] = [...sides].sort((a, b) => compareAffineScalars(a.base, b.base));
    const legs = [end.base, end.height].sort(compareAffineScalars);
    if (!first || !second || !third || !equalAffineScalars(first.base, legs[0]!)
        || !equalAffineScalars(second.base, legs[1]!) || compareAffineScalars(third.base, second.base) <= 0
        || sides.some(face => !equalAffineScalars(face.height, first.height))) return undefined;
    return {data: value, end, slant: third.base, length: first.height, ends, sides: [first, second, third]};
}
