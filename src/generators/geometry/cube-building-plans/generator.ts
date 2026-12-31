import {GeneratorValidationError} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {buildCubeBuildingPlan} from '../../../types/problem-guards/cube-building-plan.ts';
import type {CubeBuildingPlanProblem, CubeBuildingRow} from '../../../types/problems.ts';
import {type CubeBuildingPlansGeneratorConfig, CubeBuildingPlansGeneratorSchema, spec} from './spec.ts';

function choose<T>(values: readonly T[]): T {
    return values[Math.floor(random() * values.length)]!;
}

const heights = [1, 2, 3] as const;
const sideHeights = [0, 0, 1, 2] as const;

function backRow(): CubeBuildingRow {
    return [choose(sideHeights), choose(heights), choose(sideHeights)];
}

function frontRow(): CubeBuildingRow {
    const middle = choose(heights);
    const outer = choose(heights.filter(height => height !== middle));
    return random() < 0.5 ? [0, middle, outer] : [outer, middle, 0];
}

export class CubeBuildingPlansGenerator implements ProblemGenerator<CubeBuildingPlanProblem, CubeBuildingPlansGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = CubeBuildingPlansGeneratorSchema;
    readonly spec = spec;

    generate(_config: CubeBuildingPlansGeneratorConfig): ProblemStub<CubeBuildingPlanProblem> {
        const data = buildCubeBuildingPlan([backRow(), backRow(), frontRow()]);
        if (!data) throw new GeneratorValidationError('cube-building-plans', 'Expected a connected building with visibly distinct alternatives.');
        return {data};
    }
}
