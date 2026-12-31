import {expect, it} from 'vitest';
import type {CubeBuildingGrid} from '../problems.ts';
import {buildCubeBuildingPlan, cubeBuildingCells, isCubeBuildingPlanProblem} from './cube-building-plan.ts';

const grid = [[0, 1, 0], [1, 2, 0], [0, 3, 1]] as const satisfies CubeBuildingGrid;
const supported = buildCubeBuildingPlan(grid)!;

it('derives distinct front-visible alternatives with the same number of cubes', () => {
    expect(isCubeBuildingPlanProblem(supported)).toBe(true);
    expect(supported.alternatives).toEqual([
        [[0, 1, 0], [0, 2, 1], [1, 3, 0]],
        [[0, 1, 0], [1, 2, 0], [0, 1, 3]]
    ]);
    expect(cubeBuildingCells(grid)).toEqual([
        {column: 1, row: 0, layer: 0}, {column: 0, row: 1, layer: 0}, {column: 1, row: 1, layer: 0},
        {column: 1, row: 2, layer: 0}, {column: 2, row: 2, layer: 0}, {column: 1, row: 1, layer: 1},
        {column: 1, row: 2, layer: 1}, {column: 1, row: 2, layer: 2}
    ]);
    expect(supported.alternatives.map(candidate => cubeBuildingCells(candidate).length)).toEqual([8, 8]);
});

it.each([
    null, {}, {...supported, kind: 'different'}, {...supported, plan: [[0, 1, 0], [, 2, 0], [0, 3, 1]]},
    {...supported, plan: [[0, 1, 0], [1, 2, 0], [0, 4, 1]]},
    {...supported, plan: [[0, 1, 0], [1, 2, 0], [0, 3, 3]]},
    {...supported, plan: [[0, 1, 0], [1, 2, 0], [1, 3, 1]]},
    {...supported, plan: [[0, 0, 0], [1, 2, 0], [0, 3, 1]]},
    {...supported, alternatives: [supported.plan, supported.alternatives[1]]},
    {...supported, alternatives: [supported.alternatives[0], supported.plan]},
    {...supported, alternatives: [supported.alternatives[0], [[0, 1, 0], [1, 2, 0], [0, 2, 2]]]},
    {...supported, alternatives: [[1, 2, 3], supported.alternatives[1]]}
])('rejects invalid building or ambiguous candidate %#', value => {
    expect(isCubeBuildingPlanProblem(value)).toBe(false);
});
