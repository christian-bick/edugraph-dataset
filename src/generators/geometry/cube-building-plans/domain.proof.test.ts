import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {buildCubeBuildingPlan, cubeBuildingCells} from '../../../types/problem-guards/cube-building-plan.ts';
import type {CubeBuildingRow} from '../../../types/problems.ts';

it('proves that either empty corner and every unequal front height pair have two visibly distinct alternatives', () => {
    const range = createCanonicalNumericRange(5);
    const heights = [1, 2, 3] as const;
    for (const middle of heights) {
        for (const outer of heights) {
            if (middle === outer) continue;
            const frontRows: CubeBuildingRow[] = [[0, middle, outer], [outer, middle, 0]];
            for (const front of frontRows) {
                const data = buildCubeBuildingPlan([[0, 2, 1], [1, 1, 2], front])!;
                const [footprint, heightChange] = data.alternatives;
                const count = cubeBuildingCells(data.plan).length;
                expect(new Set([data.plan, footprint, heightChange].map(grid => JSON.stringify(grid[2]))).size).toBe(3);
                expect(footprint[2].indexOf(0)).not.toBe(front.indexOf(0));
                expect(heightChange[2].indexOf(0)).toBe(front.indexOf(0));
                expect(heightChange[2][1]).toBe(outer);
                expect([footprint, heightChange].map(grid => cubeBuildingCells(grid).length)).toEqual([count, count]);
                expect(hasCanonicalRangeWitness(data.plan.flat(), range)).toBe(true);
            }
        }
    }
});
