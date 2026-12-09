import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {QuantitativeDisplayProblem} from '../../../types/problems.ts';
import {DisplayReferenceChoice} from './display-reference-choice/view.tsx';
import {DisplayScaleChoice} from './display-scale-choice/view.tsx';
import {DisplayScaleInterpretation} from './display-scale-interpretation/view.tsx';

const axis: QuantitativeDisplayProblem = {
    display: 'coordinate-axis',
    feature: 'increment',
    quantity: 'Tank level',
    unit: 'litres',
    data: [{name: 'Start', value: 10}, {name: 'Middle', value: 30}, {name: 'End', value: 64}],
    reference: 10,
    increment: 10,
    alternateIncrement: 20,
    intervals: 6,
    incrementChoices: [5, 10, 20],
    referenceChoices: [0, 5, 10]
};

type ViewId = 'display-scale-choice' | 'display-scale-interpretation' | 'display-reference-choice';

const payload = (viewId: ViewId, data: QuantitativeDisplayProblem, isSolutionView: boolean): ViewRenderPayload<ViewId> => ({
    viewId, seed: 1, targetLabels: [], problem: {type: 'statistics', data, labels: []}, isSolutionView
});

it('provides six blank intervals and leaves the smallest fitting tick for the solution', () => {
    const viewId = 'display-scale-choice';
    const question = renderToStaticMarkup(<DisplayScaleChoice payload={payload(viewId, axis, false)} />);
    const solution = renderToStaticMarkup(<DisplayScaleChoice payload={payload(viewId, axis, true)} />);
    expect(question).not.toContain('>70</text>');
    expect(question).not.toContain('The smallest listed increment that fits');
    expect(solution).toContain('>70</text>');
    expect(solution).toContain('The smallest listed increment that fits is 10 litres.');
});

it('distinguishes changing the tick increment from changing the reference', () => {
    const viewId = 'display-scale-interpretation';
    const scale = renderToStaticMarkup(<DisplayScaleInterpretation payload={payload(viewId, axis, true)} />);
    const reference = renderToStaticMarkup(<DisplayScaleInterpretation
        payload={payload(viewId, {...axis, feature: 'reference'}, true)} />);
    expect(scale.match(/<svg/g)).toHaveLength(2);
    expect(scale).toContain('30 litres on both displays');
    expect(reference.match(/<svg/g)).toHaveLength(2);
    expect(reference).toContain('20 litres above the reference');
});

it('connects a zero reference with proportional bar lengths', () => {
    const viewId = 'display-reference-choice';
    const bar = {...axis, display: 'bar-graph', feature: 'reference', reference: 0, increment: 20} as const;
    const solution = renderToStaticMarkup(<DisplayReferenceChoice payload={payload(viewId, bar, true)} />);
    expect(solution.match(/<rect/g)).toHaveLength(3);
    expect(solution).toContain('A zero baseline makes each full bar length proportional to its quantity.');
});

it('gives a comparison bar chart without showing the chosen zero reference', () => {
    const viewId = 'display-reference-choice';
    const bar = {...axis, display: 'bar-graph', feature: 'reference', reference: 0, increment: 10} as const;
    const question = renderToStaticMarkup(<DisplayReferenceChoice payload={payload(viewId, bar, false)} />);
    expect(question).toContain('Draft chart for comparison');
    expect(question.match(/<rect/g)).toHaveLength(3);
    expect(question).toContain('>5</text>');
    expect(question).not.toContain('>0</text>');
    expect(question).not.toContain('Start at 0 litres');
});

it('shows both coordinate axes while withholding the chosen reference and plotted observations', () => {
    const viewId = 'display-reference-choice';
    const question = renderToStaticMarkup(<DisplayReferenceChoice payload={payload(viewId, axis, false)} />);
    expect(question).toContain('Observation number');
    expect(question).toContain('V175 H306');
    expect(question).not.toContain('>10</text>');
    expect(question).not.toContain('<circle');
});
