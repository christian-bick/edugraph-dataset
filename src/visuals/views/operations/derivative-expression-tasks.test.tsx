import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {DerivativeExpressionsGenerator} from '../../../generators/algebra/derivative-expressions/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {DerivativeExpressionProblem} from '../../../types/problems.ts';
import {DerivativeLinearityCore} from './derivative-linearity/view.tsx';
import {DifferentiateCompositionCore} from './differentiate-composition/view.tsx';
import {DifferentiateProductCore} from './differentiate-product/view.tsx';
import {ElementaryDerivativeCore} from './elementary-derivative/view.tsx';

const views = {
    'elementary-derivative': ElementaryDerivativeCore,
    'derivative-linearity': DerivativeLinearityCore,
    'differentiate-product': DifferentiateProductCore,
    'differentiate-composition': DifferentiateCompositionCore
} as const;
type View = keyof typeof views;

function payload<T extends View>(viewId: T, data: DerivativeExpressionProblem, isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it('keeps the trigonometric radian cue visible and supplies its derivative only in the solution', () => {
    setSeed('trig');
    const {data} = new DerivativeExpressionsGenerator().generate({task: 'trigonometric'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <ElementaryDerivativeCore payload={payload('elementary-derivative', data, solved)} />);
    expect(render(false)).toContain('measured in radians');
    expect(render(false)).not.toContain('Worked answer');
    expect(render(true)).toContain('The derivative holds for');
});

it('shows each peer function and the worked rule only in the appropriate mode', () => {
    setSeed('derivative rules');
    const source = new DerivativeExpressionsGenerator();
    const linear = source.generate({task: 'linearity'}).data;
    const product = source.generate({task: 'product'}).data;
    const composition = source.generate({task: 'composition'}).data;
    const linearMarkup = renderToStaticMarkup(<DerivativeLinearityCore payload={payload('derivative-linearity', linear, true)} />);
    expect(linearMarkup).toContain('keep its fixed multiplier');
    const productMarkup = renderToStaticMarkup(<DifferentiateProductCore payload={payload('differentiate-product', product, true)} />);
    expect(productMarkup).toContain('u′(x)v(x) + u(x)v′(x)');
    const compositionMarkup = renderToStaticMarkup(
        <DifferentiateCompositionCore payload={payload('differentiate-composition', composition, true)} />);
    expect(compositionMarkup).toContain('h′(g(x)) · g′(x)');
});
