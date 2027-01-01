import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {CalculusRefinementsGenerator} from '../../../generators/algebra/calculus-refinements/generator.ts';
import {RateAccumulationsGenerator} from '../../../generators/algebra/rate-accumulations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ViewTypeMap} from '../../../types/problems.ts';
import {DifferenceQuotientLimitCore} from './difference-quotient-limit/view.tsx';
import {GeometricFundamentalTheoremCore} from './geometric-fundamental-theorem/view.tsx';
import {MeaningOfAccumulationCore} from './meaning-of-accumulation/view.tsx';
import {RectangleSumLimitCore} from './rectangle-sum-limit/view.tsx';
import {StockFromRateCore} from './stock-from-rate/view.tsx';

type ViewId = 'difference-quotient-limit' | 'rectangle-sum-limit'
    | 'stock-from-rate' | 'meaning-of-accumulation' | 'geometric-fundamental-theorem';
function payload<T extends ViewId>(viewId: T, data: ViewTypeMap[T], isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it('reveals cancellation and the derivative only in the worked answer', () => {
    setSeed('limit-at-point');
    const {data} = new CalculusRefinementsGenerator().generate({task: 'derivative'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <DifferenceQuotientLimitCore config={{}} payload={payload('difference-quotient-limit', data, solved)} />);
    expect(render(false)).toContain('for h ≠ 0');
    expect(render(false)).not.toContain('Worked answer');
    expect(render(true)).toContain('Divide by h while h ≠ 0');
    expect(render(true)).toContain('from either side');
});

it('keeps all three signed partitions visible and reveals the arbitrary-n sum in the answer', () => {
    setSeed('rectangle-sum');
    const {data} = new CalculusRefinementsGenerator().generate({task: 'integral'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <RectangleSumLimitCore config={{}} payload={payload('rectangle-sum-limit', data, solved)} />);
    const question = render(false), solution = render(true);
    for (const html of [question, solution]) {
        expect(html.match(/data-role="sample-rectangle"/g)).toHaveLength(28);
        expect(html).toContain('heights from left to right');
    }
    expect(question).not.toContain('S<sub>n</sub>');
    expect(solution).toContain('S<sub>n</sub>');
});

it('evaluates from the given start and adds the signed change to the stock', () => {
    setSeed('stock-recovery');
    const {data} = new RateAccumulationsGenerator().generate({task: 'stock'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <StockFromRateCore config={{}} payload={payload('stock-from-rate', data, solved)} />);
    expect(render(false)).toContain('Write the amount S(t) as a function of time');
    expect(render(false)).not.toContain('Worked answer');
    expect(render(true)).toContain('Add the starting amount');
    expect(render(true)).toContain('One primitive of the rate');
    expect(render(true)).toContain('<sup>t</sup> r(u) du');
});

it.each(['formula', 'graph'] as const)('interprets the net contribution in the selected %s mode', format => {
    setSeed('rate-meaning');
    const {data} = new RateAccumulationsGenerator().generate({task: 'meaning'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <MeaningOfAccumulationCore config={{format}} payload={payload('meaning-of-accumulation', data, solved)} />);
    const question = render(false), solution = render(true);
    expect(question.includes('<svg')).toBe(format === 'graph');
    expect(question).not.toContain('Worked answer');
    expect(question).not.toContain('A positive rate adds');
    expect(solution).toContain('negative contribution');
    expect(solution).toContain('when the initial amount is zero');
});

it('ties both strip widths to the same accumulation and justifies the two-sided limit', () => {
    setSeed('fundamental-theorem');
    const {data} = new RateAccumulationsGenerator().generate({task: 'theorem'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <GeometricFundamentalTheoremCore config={{}} payload={payload('geometric-fundamental-theorem', data, solved)} />);
    const question = render(false), solution = render(true);
    for (const html of [question, solution]) expect(html.match(/Highlighted incremental strip/g)).toHaveLength(2);
    expect(question).not.toContain('If h is negative');
    expect(solution).toContain('If h is negative');
    expect(solution).toContain('A − F is constant');
});
