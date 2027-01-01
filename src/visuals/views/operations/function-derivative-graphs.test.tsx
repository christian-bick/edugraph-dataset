import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {functionDerivativeGraph} from '../../../types/function-derivative-graph-problems.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {FunctionDerivativeGraphProblem} from '../../../types/problems.ts';
import {SketchDerivativeGraphCore} from './sketch-derivative-graph/view.tsx';
import {SketchPrimitiveGraphCore} from './sketch-primitive-graph/view.tsx';

type View = 'sketch-derivative-graph' | 'sketch-primitive-graph';
function payload<T extends View>(viewId: T, data: FunctionDerivativeGraphProblem, isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it('keeps the original function in both modes and leaves the derivative undefined at the corner', () => {
    const data = functionDerivativeGraph('derivative', [-4, 2, 4, -2], 0, false);
    const render = (solved: boolean) => renderToStaticMarkup(<SketchDerivativeGraphCore payload={payload('sketch-derivative-graph', data, solved)} />);
    const question = render(false);
    const solution = render(true);
    expect(question.match(/<svg/g)).toHaveLength(2);
    expect(question).not.toContain('Worked answer');
    expect(question.match(/data-input="0"/g)).toBeNull();
    expect(solution.match(/data-input="0"/g)).toHaveLength(2);
    expect(solution).toContain('different one-sided slopes');
});

it.each([false, true])('uses an exact anchor or explains vertical translations for the primitive sketch (anchored=%s)', anchored => {
    const data = functionDerivativeGraph('primitive', [-4, 2, 2, -4], anchored ? 2 : 0, anchored);
    const render = (solved: boolean) => renderToStaticMarkup(<SketchPrimitiveGraphCore payload={payload('sketch-primitive-graph', data, solved)} />);
    const question = render(false);
    const solution = render(true);
    expect(question.match(/<svg/g)).toHaveLength(2);
    expect(question.includes('must pass through')).toBe(anchored);
    expect(solution.includes('Every vertical translation')).toBe(!anchored);
    expect(solution).toContain('Larger magnitudes');
    expect(solution).not.toContain('data-input="0"');
});
