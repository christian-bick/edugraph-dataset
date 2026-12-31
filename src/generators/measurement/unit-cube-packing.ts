import type {UnitCubeCell, UnitCubeVolumeProblem} from '../../types/problems.ts';

/** Construct the complete ordered unit-cube cover of the given rectangular bounds. */
export function createUnitCubePacking(
    bounds: UnitCubeVolumeProblem['bounds'], unitId: UnitCubeVolumeProblem['unitId'], enumerated: boolean
): UnitCubeVolumeProblem {
    const {columns, rows, layers} = bounds;
    const occupiedCells: UnitCubeCell[] = [];
    for (let layer = 0; layer < layers; layer++) {
        for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) occupiedCells.push({column, row, layer});
        }
    }
    return {kind: 'unit-cube-packing', unitId, unitCubeEdgeLength: 1, bounds: {...bounds}, occupiedCells,
        ...(enumerated ? {countingTrace: occupiedCells.map((cell, index) => ({cell, ordinal: index + 1}))} : {}),
        cubeCount: occupiedCells.length};
}
