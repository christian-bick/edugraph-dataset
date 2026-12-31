import type {PolyhedralNetProblem, UnitCubeCell} from './problems.ts';

export type SolidModelBounds = Readonly<{columns: number; rows: number; layers: number}>;

/** The target box and the complete components that assemble into its requested model. */
export type SolidModelPartsProblem = Readonly<{
    kind: 'solid-model-parts';
    bounds: SolidModelBounds;
}> & (
    | Readonly<{
        construction: 'boundary';
        /** The net faces and solid edges give both complete boundary representations. */
        polyhedron: PolyhedralNetProblem;
    }>
    | Readonly<{
        construction: 'filled';
        unitCubeEdgeLength: 1;
        /** The full cube, including concealed positions, ordered by layer, row, and column. */
        occupiedCells: readonly Readonly<UnitCubeCell>[];
    }>
);
