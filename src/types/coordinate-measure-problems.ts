import type {IntegerPlanePoint} from './equations-and-slope.ts';
import type {SignedRational} from './problems.ts';

/** AP:PB fixes a fraction of the displacement from the ordered start to the end. */
export type DirectedSegmentRatioProblem = Readonly<{
    start: IntegerPlanePoint;
    end: IntegerPlanePoint;
    firstShare: number;
    secondShare: number;
    displacement: IntegerPlanePoint;
    fractionFromStart: SignedRational;
    divisionPoint: Readonly<{x: SignedRational; y: SignedRational}>;
}>;

export type PolygonMeasureProfile = 'perimeter' | 'triangle-area' | 'rectangle-area';
export type PolygonDistanceEdge = Readonly<{
    dx: number; dy: number; squaredLength: number; integerLength: number | null;
}>;
export type CoordinatePolygonMeasuresProblem =
    | Readonly<{
        profile: 'perimeter'; vertices: readonly IntegerPlanePoint[]; edges: readonly PolygonDistanceEdge[];
        perimeter: Readonly<{integerPart: number; radicals: readonly Readonly<{radicand: number; count: number}>[]}>;
    }>
    | Readonly<{
        profile: 'triangle-area' | 'rectangle-area'; vertices: readonly IntegerPlanePoint[];
        /** Products x_i y_(i+1) and y_i x_(i+1) include the edge back to the first vertex. */
        products: readonly Readonly<{forward: number; reverse: number}>[];
        signedDoubleArea: number; area: SignedRational;
    }>;
