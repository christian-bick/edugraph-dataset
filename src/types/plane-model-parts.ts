export type TriangleLatticePoint = readonly [column: number, row: number];
export type PlaneModelTriangle = readonly [TriangleLatticePoint, TriangleLatticePoint, TriangleLatticePoint];

/** An outline and the complete nonoverlapping arrangement of identical equilateral tiles. */
export type PlaneModelPartsProblem = {
    kind: 'plane-model-parts';
    material: 'pattern-blocks' | 'digital-tiles';
    boundary: readonly TriangleLatticePoint[];
    placedTiles: readonly PlaneModelTriangle[];
};

export const triangleLatticeNeighbors = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]] as const;
export const triangleLatticeCenter = [0, 0] as const;
