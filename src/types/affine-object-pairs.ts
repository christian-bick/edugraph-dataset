import type {SpatialLine, SpatialPlane} from './spatial-affine-objects.ts';
import type {SpatialTriple} from './spatial-vector-configurations.ts';

export type AffineLinePair = Readonly<{
    kind: 'lines'; dimension: 2 | 3; first: SpatialLine; second: SpatialLine;
    relation: 'equal' | 'parallel' | 'intersect' | 'skew'; common?: SpatialTriple; parameters?: readonly [number, number];
}>;
export type AffineLinePlanePair = Readonly<{
    kind: 'line-and-plane'; line: SpatialLine; plane: SpatialPlane;
    relation: 'contained' | 'parallel' | 'intersect'; common?: SpatialTriple; parameter?: number;
}>;
export type AffinePlanePair = Readonly<{
    kind: 'planes'; first: SpatialPlane; second: SpatialPlane;
    relation: 'equal' | 'parallel' | 'intersect'; common?: SpatialLine;
}>;
export type AffineObjectPairProblem = AffineLinePair | AffineLinePlanePair | AffinePlanePair;
