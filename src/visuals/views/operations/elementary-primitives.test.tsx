import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {polynomialPrimitiveProblem, reciprocalPrimitiveProblem} from '../../../types/elementary-primitive-problems.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ElementaryPrimitiveProblem} from '../../../types/problems.ts';
import {AntiderivativeFamilyCore} from './antiderivative-family/view.tsx';
import {IntegralViaPrimitiveCore} from './integral-via-primitive/view.tsx';
import {ReciprocalLogPrimitiveCore} from './reciprocal-log-primitive/view.tsx';

type View = 'antiderivative-family' | 'integral-via-primitive' | 'reciprocal-log-primitive';
function payload<T extends View>(viewId: T, data: ElementaryPrimitiveProblem, isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it('keeps the family and derivative check in the solution', () => {
    const data = polynomialPrimitiveProblem('family', [2, -1, 2], [-2, 1]);
    const render = (solved: boolean) => renderToStaticMarkup(<AntiderivativeFamilyCore payload={payload('antiderivative-family', data, solved)} />);
    expect(render(false)).not.toContain('C ∈ ℝ');
    expect(render(true)).toContain('C ∈ ℝ');
    expect(render(true)).toContain('The derivative of C is zero.');
});

it('substitutes both reversed limits and cancels the shared constant', () => {
    const data = polynomialPrimitiveProblem('definite', [-1, 0, 2], [2, 0]);
    const markup = renderToStaticMarkup(<IntegralViaPrimitiveCore payload={payload('integral-via-primitive', data, true)} />);
    expect(markup).toContain('F(0) − F(2)');
    expect(markup).toContain('cancels in their difference');
});

it('verifies the logarithmic primitive on the positive half-line', () => {
    const data = reciprocalPrimitiveProblem([6, 2]);
    const render = (solved: boolean) => renderToStaticMarkup(<ReciprocalLogPrimitiveCore payload={payload('reciprocal-log-primitive', data, solved)} />);
    expect(render(false)).not.toContain('ln(x)');
    expect(render(true)).toContain('(ln(x))′ = 1/x');
    expect(render(true)).toContain('(ln(2) + C) − (ln(6) + C)');
});
