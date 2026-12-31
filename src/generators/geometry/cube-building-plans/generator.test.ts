import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isCubeBuildingPlanProblem} from '../../../types/problem-guards/cube-building-plan.ts';
import {CubeBuildingPlansGenerator} from './generator.ts';

const generator = new CubeBuildingPlansGenerator();

it('draws and replays varied oriented cubical plans', () => {
    const plans = new Set<string>();
    const corners = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const first = generator.generate({});
        setSeed(seed);
        expect(generator.generate({})).toEqual(first);
        expect(isCubeBuildingPlanProblem(first.data)).toBe(true);
        const {plan} = first.data;
        plans.add(JSON.stringify(plan));
        corners.add(plan[2][0] === 0 ? 'left' : 'right');
    }
    expect(plans.size).toBeGreaterThan(50);
    expect(corners).toEqual(new Set(['left', 'right']));
});
