import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {derivativeBehavior} from '../../../types/derivative-behavior-problems.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {DerivativeBehaviorProblem} from '../../../types/problems.ts';
import {ClosedIntervalExtremaCore} from './closed-interval-extrema/view.tsx';
import {DerivativeLocalExtremaCore} from './derivative-local-extrema/view.tsx';
import {DerivativeMonotonicityCore} from './derivative-monotonicity/view.tsx';

type View = 'closed-interval-extrema' | 'derivative-local-extrema' | 'derivative-monotonicity';
function payload<T extends View>(viewId: T, data: DerivativeBehaviorProblem, isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}
const doubleRoot = [{kind: 'linear', root: -1, multiplicity: 2}, {kind: 'linear', root: 1, multiplicity: 1}] as const;

it('joins runs through the isolated zero in the worked answer', () => {
    const data = derivativeBehavior('monotonicity', 12, doubleRoot, 0, null);
    const render = (solved: boolean) => renderToStaticMarkup(<DerivativeMonotonicityCore payload={payload('derivative-monotonicity', data, solved)} />);
    expect(render(false)).not.toContain('Worked answer');
    expect(render(true)).toContain('adjacent intervals join');
    expect(render(true)).toContain('Decreasing on (−∞, 1)');
});

it('explains why the double root produces no local extremum', () => {
    const data = derivativeBehavior('local-extrema', 12, doubleRoot, 0, null);
    const markup = renderToStaticMarkup(<DerivativeLocalExtremaCore payload={payload('derivative-local-extrema', data, true)} />);
    expect(markup).toContain('neither a maximum nor a minimum');
    expect(markup).toContain('local minimum');
});

it('shows both endpoints and all tied inputs in the closed interval', () => {
    const factors = [-2, 0, 2].map(root => ({kind: 'linear', root, multiplicity: 1} as const));
    const data = derivativeBehavior('closed-extrema', 12, factors, 0, [-3, 3]);
    const markup = renderToStaticMarkup(<ClosedIntervalExtremaCore payload={payload('closed-interval-extrema', data, true)} />);
    expect(markup).toContain('Left endpoint');
    expect(markup).toContain('Right endpoint');
    expect(markup).toContain('at x = −2 and 2');
    expect(markup).toContain('at x = −3 and 3');
});
