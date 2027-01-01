import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {RepeatedChanceRunsProblem} from '../../../../types/repeated-chance-runs.ts';
import {SimulationRunDecisionCore} from './view.tsx';

const runs = [{hits: 9, trials: 10, discarded: 2}, {hits: 3, trials: 10, discarded: 2}, {hits: 12, trials: 30, discarded: 3}] as const;
const problem = {kind: 'repeated-chance-runs', source: 'simulation', experiment: 'board-race',
    benchmark: {numerator: 1, denominator: 2}, runs} as const;
function render(data: RepeatedChanceRunsProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<SimulationRunDecisionCore payload={{viewId: 'simulation-run-decision',
        problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('asks for a pooled decision while exposing counts and valid trial totals only', () => {
    const question = render(problem, false);
    expect(question).toContain('Discarded attempts');
    expect(question).toContain('Benchmark: 1/2');
    expect(question).toContain('Pool the hits and valid trials');
    expect(question).not.toContain('data-role="pooled-decision"');
    expect(question).not.toContain('24/50');
});

it('pooling can reverse the impression from an unweighted mean of run rates', () => {
    const solution = render(problem, true);
    expect(solution).toContain('24 hits ÷ 50 valid trials = 24/50');
    expect(solution).toContain('The pooled estimate is below the benchmark.');
    expect(solution).toContain('larger runs contribute more');
});

it('distinguishes an estimate above, below or equal to the exact benchmark', () => {
    expect(render({...problem, benchmark: {numerator: 2, denominator: 5}}, true)).toContain('above the benchmark');
    expect(render({...problem, runs: [runs[0], runs[1], {...runs[2], hits: 13}]}, true)).toContain('equals the benchmark');
    expect(() => render({...problem, benchmark: {numerator: 3, denominator: 2}}, true)).toThrow('valid simulated runs');
});
