import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ChanceRunBatch, RepeatedChanceRunsProblem} from '../../../../types/repeated-chance-runs.ts';
import {TrialCountInterpretationCore} from './view.tsx';

const basis = {kind: 'repeated-chance-runs', source: 'observation', experiment: 'spinner',
    model: {eventOutcomes: 5, equiprobableOutcomes: 10}} as const;
function runs(trials: number, first: number, second: number, third: number, fourth: number): ChanceRunBatch {
    return [{trials, hits: first}, {trials, hits: second}, {trials, hits: third}, {trials, hits: fourth}];
}
function render(data: RepeatedChanceRunsProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<TrialCountInterpretationCore payload={{viewId: 'trial-count-interpretation',
        problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('presents the actual fixed model and two observed group sizes without revealing spread in question mode', () => {
    const data = {...basis, batches: [runs(8, 2, 3, 4, 5), runs(24, 9, 11, 13, 16)]} as const;
    const question = render(data, false);
    expect(question).toContain('10 equal sectors, 5 of them teal');
    expect(question).toContain('Smaller runs · 8 trials per run');
    expect(question).toContain('Larger runs · 24 trials per run');
    expect(question).toContain('data-role="observed-rate-plot"');
    expect(question).not.toContain('data-role="observed-spread-mark"');
    expect(question).not.toContain('data-role="observed-reliability-proof"');
    const answer = render(data, true);
    expect(answer).toContain('The larger runs have a smaller observed spread.');
    expect(answer.match(/data-role="observed-spread-mark"/g)).toHaveLength(2);
    expect(answer).toContain('5/8 − 2/8 = 3/8');
    expect(answer).toContain('16/24 − 9/24 = 7/24');
    expect(answer).toContain('a larger run at about 66.7% is farther from the model chance than a smaller run at about 50%');
});

it('preserves a tie and a sample where larger runs have the larger spread', () => {
    const small = runs(8, 3, 4, 4, 5);
    const equal = render({...basis, experiment: 'replacement-draw', batches: [small, runs(24, 9, 11, 13, 15)]}, true);
    expect(equal).toContain('The observed spreads are equal.');
    expect(equal).toContain('Each token is replaced before the next draw, and the bag is mixed.');
    const larger = render({...basis, batches: [small, runs(24, 5, 11, 17, 19)]}, true);
    expect(larger).toContain('The larger runs have a greater observed spread in these data.');
    expect(larger).toContain('Relative frequencies generally cluster closer to the model chance');
});

it('rejects simulated evidence in the observed-batch projection', () => {
    expect(() => render({kind: 'repeated-chance-runs', source: 'simulation', experiment: 'board-race',
        benchmark: {numerator: 1, denominator: 2},
        runs: [{hits: 2, trials: 5, discarded: 1}, {hits: 6, trials: 9, discarded: 0}, {hits: 4, trials: 10, discarded: 0}]}, false))
        .toThrow('observed independent trials');
});
