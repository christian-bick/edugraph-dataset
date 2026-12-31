import type {CubeBuildingGrid, CubeBuildingHeight, CubeBuildingPlanProblem, CubeBuildingRow, UnitCubeCell} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isHeight = (value: unknown): value is CubeBuildingHeight => isSafeInteger(value) && value >= 0 && value <= 3;

function isGrid(value: unknown): value is CubeBuildingGrid {
    return isDenseArray(value) && value.length === 3
        && value.every(row => isDenseArray(row) && row.length === 3 && row.every(isHeight));
}

function mirroredRow([left, middle, right]: CubeBuildingRow): CubeBuildingRow {
    return [right, middle, left];
}

function sameGrid(first: CubeBuildingGrid, second: CubeBuildingGrid): boolean {
    return first.every((row, rowIndex) => row.every((height, column) => second[rowIndex]![column] === height));
}

/** Explicit columns are built from the ground up and enumerated by layer, row, then column. */
export function cubeBuildingCells(grid: CubeBuildingGrid): UnitCubeCell[] {
    const cells: UnitCubeCell[] = [];
    for (let layer = 0; layer < 3; layer++) {
        grid.forEach((row, rowIndex) => row.forEach((height, column) => {
            if (height > layer) cells.push({column, row: rowIndex, layer});
        }));
    }
    return cells;
}

/** An occupied center spine keeps all stacks connected. Both changes remain visible on the front face. */
export function buildCubeBuildingPlan(plan: CubeBuildingGrid): CubeBuildingPlanProblem | undefined {
    if (!plan.every(([, middle]) => middle > 0)) return undefined;
    const [left, middle, right] = plan[2];
    if ((left === 0) === (right === 0) || (left || right) === middle) return undefined;

    const footprint: CubeBuildingGrid = [mirroredRow(plan[0]), mirroredRow(plan[1]), mirroredRow(plan[2])];
    const differentFrontHeights: CubeBuildingRow = left === 0 ? [0, right, middle] : [middle, left, 0];
    const heights: CubeBuildingGrid = [plan[0], plan[1], differentFrontHeights];
    return {kind: 'cube-building-plan', plan, alternatives: [footprint, heights]};
}

export function isCubeBuildingPlanProblem(value: unknown): value is CubeBuildingPlanProblem {
    if (!isRecord(value) || value.kind !== 'cube-building-plan' || !isGrid(value.plan)
        || !isDenseArray(value.alternatives) || value.alternatives.length !== 2) return false;
    const [footprint, heights] = value.alternatives;
    if (!isGrid(footprint) || !isGrid(heights)) return false;
    const expected = buildCubeBuildingPlan(value.plan);
    return !!expected && sameGrid(footprint, expected.alternatives[0]) && sameGrid(heights, expected.alternatives[1]);
}
