import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {BinomialCountProblem} from '../../../types/binomial-counts.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {BinomialCountSummariesCore} from './binomial-count-summaries/view.tsx';
import {BinomialEventProbabilityCore} from './binomial-event-probability/view.tsx';
import {BinomialModelChoiceCore} from './binomial-model-choice/view.tsx';
import {NormalApproximationConditionsCore} from './normal-approximation-conditions/view.tsx';

const model = {trials: 5, probability: [1, 2]} as const;
type BinomialView = 'binomial-count-summaries' | 'binomial-event-probability' | 'binomial-model-choice' | 'normal-approximation-conditions';
function payload<V extends BinomialView>(data: BinomialCountProblem, isSolutionView: boolean): ViewRenderPayload<V> {
    return {problem: {data}, seed: 2, isSolutionView} as ViewRenderPayload<V>;
}

it.each([
    ['fixed-count', 'stopping rule'], ['constant-probability', 'changes the success probability'], ['independence', 'results are dependent']
] as const)('gives a specific reason for the %s exception', (failure, reason) => {
    const data: BinomialCountProblem = {kind: 'binomial-counts', relation: 'model', model,
        comparison: failure === 'constant-probability' ? {failure, nextProbability: [1, 3]} : {failure}};
    const render = (solution: boolean) => renderToStaticMarkup(<BinomialModelChoiceCore payload={payload(data, solution)} />);
    expect(render(false)).not.toContain('binomial-choice');
    expect(render(true)).toContain(reason);
    expect(render(true)).toContain('Plan 1 is binomial');
});

it.each([
    ['mass', 'exactly', 'P(X = 2) = 5/16'], ['cumulative', 'at most', 'P(X ≤ 2) = 1/2']
] as const)('expresses the %s event and supplies its exact answer only in solution', (relation, word, result) => {
    const data: BinomialCountProblem = {kind: 'binomial-counts', relation, count: 2, model};
    const render = (solution: boolean) => renderToStaticMarkup(<BinomialEventProbabilityCore payload={payload(data, solution)} />);
    expect(render(false)).toContain(word);
    expect(render(false)).not.toContain('binomial-event-result');
    expect(render(true)).toContain(result);
});

it('interprets the mean, standard deviation and observed distance in counts', () => {
    const data: BinomialCountProblem = {kind: 'binomial-counts', relation: 'moments', model, observed: 4};
    const render = (solution: boolean) => renderToStaticMarkup(<BinomialCountSummariesCore payload={payload(data, solution)} />);
    expect(render(false)).not.toContain('binomial-mean');
    expect(render(true)).toContain('1.5 successes above');
    expect(render(true)).toContain('√(5/4)');
});

it('shows both complete count plots, with the criterion and concentration interpretation in solution', () => {
    const normal = {trials: 20, probability: [1, 2]} as const;
    const skew = {trials: 20, probability: [4, 5]} as const;
    const data: BinomialCountProblem = {kind: 'binomial-counts', relation: 'normal', model: normal, skewedModel: skew, minimumExpected: 5};
    const render = (solution: boolean) => renderToStaticMarkup(<NormalApproximationConditionsCore payload={payload(data, solution)} />);
    expect(render(false).match(/data-role="binomial-mass-chart"/g)).toHaveLength(2);
    expect(render(false).match(/data-count=/g)).toHaveLength(42);
    expect(render(false)).not.toContain('normal-condition-proof');
    expect(render(true)).toContain('concentration around the mean');
    expect(render(true)).toContain('a longer left tail');
    expect(render(true)).toContain('One falls below the threshold');
});
