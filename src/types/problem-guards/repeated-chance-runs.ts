import type {ChanceRun, RepeatedChanceRunsProblem, SimulationRun} from '../repeated-chance-runs.ts';
import {isRecord} from './values.ts';

export const simulationExperiments = ['board-race', 'robot-route', 'target-drop'] as const;
export const observationExperiments = ['spinner', 'replacement-draw'] as const;

function bounded(value: unknown, min: number, max: number): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

function isRun(value: unknown): value is ChanceRun {
    return isRecord(value) && bounded(value.trials, 1, 1000) && bounded(value.hits, 0, value.trials);
}

function isBatch<T extends ChanceRun>(value: unknown, check: (row: unknown) => row is T): value is readonly [T, T, T, ...T[]] {
    if (!Array.isArray(value) || !bounded(value.length, 3, 5)) return false;
    return Array.from(value).every(check);
}

function isSimulationRun(value: unknown): value is SimulationRun {
    return isRecord(value) && bounded(value.discarded, 0, 20) && isRun(value);
}

function varied(runs: readonly [ChanceRun, ...ChanceRun[]]): boolean {
    const first = runs[0];
    return runs.some(run => run.hits * first.trials !== first.hits * run.trials);
}

export function isRepeatedChanceRunsProblem(value: unknown): value is RepeatedChanceRunsProblem {
    if (!isRecord(value) || value.kind !== 'repeated-chance-runs') return false;
    const problem = value as RepeatedChanceRunsProblem;
    if (problem.source === 'simulation') {
        const {benchmark, runs} = problem;
        return simulationExperiments.includes(problem.experiment) && isRecord(benchmark) && bounded(benchmark.denominator, 2, 20) &&
            bounded(benchmark.numerator, 1, benchmark.denominator - 1) && isBatch(runs, isSimulationRun) &&
            runs.some(run => run.trials !== runs[0].trials) && varied(runs);
    }
    if (problem.source === 'observation' && observationExperiments.includes(problem.experiment) &&
        isRecord(problem.model) && bounded(problem.model.equiprobableOutcomes, 2, 20) &&
        bounded(problem.model.eventOutcomes, 1, problem.model.equiprobableOutcomes - 1) &&
        Array.isArray(problem.batches) && problem.batches.length === 2) {
        const [small, large] = problem.batches;
        return isBatch(small, isRun) && isBatch(large, isRun) && small[0].trials < large[0].trials &&
            small.every(run => run.trials === small[0].trials) && large.every(run => run.trials === large[0].trials) &&
            varied(small) && varied(large);
    }
    return false;
}
