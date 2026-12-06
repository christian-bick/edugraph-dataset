import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ChanceEventAssignment, ChanceLikelihoodInterpretationProblem, ChanceLikelihoodOrderProblem, ViewTypeMap} from '../../../types/problems.ts';
import {EventLikelihoodInterpretationCore} from './event-likelihood-interpretation/view.tsx';
import {EventLikelihoodOrderCore} from './event-likelihood-order/view.tsx';

const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const experiment = {kind: 'spinner', outcomes: [
    {id: 'red', label: 'Red', probability: q(1, 10)}, {id: 'blue', label: 'Blue', probability: q(1, 5)},
    {id: 'green', label: 'Green', probability: q(1, 5)}, {id: 'gold', label: 'Gold', probability: q(1, 2)}
]} as const;
const named = (id: string, label: string, outcomeIndices: readonly number[], probability: ChanceEventAssignment['probability']): ChanceEventAssignment =>
    ({id, label, outcomeIndices, probability});
const red = named('red', 'The spinner lands on red', [0], q(1, 10));
const blue = named('blue', 'The spinner lands on blue', [1], q(1, 5));
const green = named('green', 'The spinner lands on green', [2], q(1, 5));
const gold = named('gold', 'The spinner lands on gold', [3], q(1, 2));
const purple = named('purple', 'The spinner lands on purple', [], q(0));
const anyColor = named('any', 'The spinner lands on one of its colors', [0, 1, 2, 3], q(1));
const otherThanRed = named('other-than-red', 'The spinner does not land on red', [1, 2, 3], q(9, 10));

function payload<View extends 'event-likelihood-interpretation' | 'event-likelihood-order'>(viewId: View,
    data: ViewTypeMap[View], isSolutionView: boolean): ViewRenderPayload<View> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it.each([
    [purple, 'impossible', 'The event cannot occur'],
    [red, 'near-zero', 'unlikely, but it can occur'],
    [gold, 'near-half', 'are equally likely'],
    [otherThanRed, 'near-one', 'likely, but it can still fail to occur'],
    [anyColor, 'certain', 'The event is certain']
] as const)('shows the assigned probability while withholding the verbal interpretation', (assignment, likelihood, explanation) => {
    const data: ChanceLikelihoodInterpretationProblem = {kind: 'chance-process', profile: 'interpret-likelihood', experiment, assignment, likelihood};
    const question = renderToStaticMarkup(<EventLikelihoodInterpretationCore payload={payload('event-likelihood-interpretation', data, false)} />);
    const solution = renderToStaticMarkup(<EventLikelihoodInterpretationCore payload={payload('event-likelihood-interpretation', data, true)} />);
    expect(question).toContain(assignment.label);
    expect(question).toContain('data-role="assigned-probability"');
    expect(question).not.toContain('data-role="event-likelihood-meaning"');
    expect(solution).toContain('data-role="assigned-probability-scale"');
    expect(solution).toContain(explanation);
});

it('preserves the given mixed order in question mode and groups tied events only in the worked answer', () => {
    const data: ChanceLikelihoodOrderProblem = {kind: 'chance-process', profile: 'order-likelihood', experiment,
        assignments: [blue, otherThanRed, purple, green, anyColor, red], ascending: [['purple'], ['red'], ['blue', 'green'], ['other-than-red'], ['any']]};
    const question = renderToStaticMarkup(<EventLikelihoodOrderCore payload={payload('event-likelihood-order', data, false)} />);
    const solution = renderToStaticMarkup(<EventLikelihoodOrderCore payload={payload('event-likelihood-order', data, true)} />);
    expect([...question.matchAll(/data-event-id="([^"]+)"/g)].map(match => match[1])).toEqual(['blue', 'other-than-red', 'purple', 'green', 'any', 'red']);
    expect(question).not.toContain('data-role="equal-likelihood-group"');
    expect([...solution.matchAll(/data-role="equal-likelihood-group"><span[^>]*>([^<]+)<\/span>/g)].map(match => match[1]))
        .toEqual(['0', '1/10', '1/5', '9/10', '1']);
    expect(solution).toContain('The spinner lands on blue, The spinner lands on green (tied)');
});

it('rejects a tied probability split into two ranks', () => {
    const data: ChanceLikelihoodOrderProblem = {kind: 'chance-process', profile: 'order-likelihood', experiment,
        assignments: [blue, green, red], ascending: [['red'], ['blue'], ['green']]};
    expect(() => renderToStaticMarkup(<EventLikelihoodOrderCore payload={payload('event-likelihood-order', data, true)} />))
        .toThrow('checked ordering');
});
