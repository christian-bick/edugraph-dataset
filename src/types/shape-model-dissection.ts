import type {PlaneModelTriangle, TriangleLatticePoint} from './plane-model-parts.ts';
import type {NetEdgePair, PolyhedralNetProblem, UnitCubeCell} from './problems.ts';

type InvestigationSource = Readonly<{kind: 'shape-model-dissection'}>;

/** An assembled model and exact contact evidence that can be inspected after separation. */
export type ShapeModelDissectionProblem = InvestigationSource & (
    | Readonly<{
        model: 'tiles';
        boundary: readonly TriangleLatticePoint[];
        tiles: readonly PlaneModelTriangle[];
        contact: Readonly<{
            tileIndices: readonly [number, number];
            edge: readonly [TriangleLatticePoint, TriangleLatticePoint];
        }>;
    }>
    | Readonly<{
        model: 'cubes';
        side: 2 | 3;
        /** All unit cubes in layer, row, then column order. */
        occupiedCells: readonly Readonly<UnitCubeCell>[];
        contact: Readonly<{
            cells: readonly [Readonly<UnitCubeCell>, Readonly<UnitCubeCell>];
            axis: 'column' | 'row' | 'layer';
        }>;
    }>
    | Readonly<{
        model: 'boundary';
        bounds: Readonly<{columns: number; rows: number; layers: number}>;
        polyhedron: PolyhedralNetProblem;
        faceContact: NetEdgePair;
        stickJoint: Readonly<{vertexId: string; edgeIds: readonly [string, string, string]}>;
    }>
);
