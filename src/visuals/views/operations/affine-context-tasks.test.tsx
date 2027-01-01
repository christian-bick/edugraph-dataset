import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {signedAffineContexts} from '../../../types/functions-and-bivariate-statistics.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {affineRule} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import type {SignedAffineQuantityProblem} from '../../../types/problems.ts';
import {AffineContextInversionCore} from './affine-context-inversion/view.tsx';
import {AffineContextPredictionCore} from './affine-context-prediction/view.tsx';
import {AffineParameterCrosswalkCore} from './affine-parameter-crosswalk/view.tsx';
import {AffineSituationInventionCore} from './affine-situation-invention/view.tsx';

type ViewId = 'affine-parameter-crosswalk' | 'affine-context-prediction' | 'affine-context-inversion' | 'affine-situation-invention';

function evidence(slope: number, intercept: number) {
    const relation = affineRule(slope, intercept, [0, 1, 3, 4]);
    const [initial, first, second] = relation.points;
    return {kind: 'signed-affine-quantity' as const, ...signedAffineContexts.elevation, relation,
        parameterWitness: {initial: initial!, first: first!, second: second!,
            inputDifference: 2, outputDifference: second!.y - first!.y}};
}

function payload<T extends ViewId>(viewId: T, data: SignedAffineQuantityProblem, isSolutionView: boolean): ViewRenderPayload<T> {
    const problem = {type: 'arithmetic' as const, data, labels: []};
    return {viewId, problem, isSolutionView, seed: 1, targetLabels: []};
}

it.each([-1.5, 0, 1.5])('aligns the coefficient, rise and table differences for slope %s', slope => {
    const data = {...evidence(slope, -4), source: 'signed-parameters' as const};
    const render = (solved: boolean) => renderToStaticMarkup(
        <AffineParameterCrosswalkCore config={{}} payload={payload('affine-parameter-crosswalk', data, solved)} />);
    const question = render(false), solution = render(true);
    for (const html of [question, solution]) {
        expect(html).toContain('aria-label="Affine rule"');
        expect(html).toContain('<table');
        expect(html).toContain('Coordinate graph of y against x');
    }
    expect(question).not.toContain('Highlighted run, rise and intercept');
    expect(question).not.toContain('Worked answer');
    expect(solution).toContain('Highlighted run, rise and intercept');
    expect(solution).toContain('rise ÷ run');
    expect(solution).toContain('meets the y-axis');
});

it.each([{slope: 1, intercept: -4, meaning: '1 meter below the marker'},
    {slope: 1, intercept: -3, meaning: 'level with the marker'},
    {slope: 2, intercept: -4, meaning: '2 meters above the marker'}])('explains a prediction as $meaning', ({slope, intercept, meaning}) => {
    const base = evidence(slope, intercept);
    const data: SignedAffineQuantityProblem = {...base, source: 'signed-prediction',
        application: {context: 'elevation', interval: [0, 4], point: base.parameterWitness.second}};
    const render = (solved: boolean) => renderToStaticMarkup(
        <AffineContextPredictionCore config={{}} payload={payload('affine-context-prediction', data, solved)} />);
    expect(render(false)).toContain('0 ≤ x ≤ 4');
    expect(render(false)).toContain('Find y after 3 seconds');
    expect(render(false)).not.toContain('Substitute x');
    expect(render(true)).toContain('Substitute x = 3');
    expect(render(true)).toContain(meaning);
});

it('gives only the contextual output in the inversion prompt and solves and verifies it in the answer', () => {
    const base = evidence(-1.5, -2);
    const data: SignedAffineQuantityProblem = {...base, source: 'signed-inversion',
        application: {context: 'elevation', interval: [0, 4], point: base.parameterWitness.second}};
    const render = (solved: boolean) => renderToStaticMarkup(
        <AffineContextInversionCore config={{}} payload={payload('affine-context-inversion', data, solved)} />);
    expect(render(false)).toContain('6.5 meters below the marker');
    expect(render(false)).not.toContain('3 seconds');
    expect(render(false)).not.toContain('from both sides');
    expect(render(true)).toContain('Subtract −2 from both sides');
    expect(render(true)).toContain('divide by the nonzero coefficient −1.5');
    expect(render(true)).toContain('0 ≤ 3 ≤ 4');
    expect(render(true)).toContain('After 3 seconds');
});

it.each([-0.5, 0, 1])('withholds the model context in the invention prompt for slope %s', slope => {
    const data = {...evidence(slope, -2), source: 'signed-parameters' as const};
    const render = (solved: boolean) => renderToStaticMarkup(
        <AffineSituationInventionCore config={{}} payload={payload('affine-situation-invention', data, solved)} />);
    const question = render(false), solution = render(true);
    expect(question).toContain('Choose a sensible domain');
    expect(question).not.toContain('seconds');
    expect(question).not.toContain('meters');
    expect(question).not.toContain('0 ≤ x ≤ 4');
    expect(solution).toContain('One possible situation');
    expect(solution).toContain('starts 2 meters below the marker');
    expect(solution).toContain('0 ≤ x ≤ 4');
    expect(solution).toContain('After 1 second');
    expect(solution).toContain(slope === 0 ? 'stays at this value' : 'per second');
});
