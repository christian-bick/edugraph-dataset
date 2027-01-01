import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {functionLocalRate} from '../../../types/function-local-rate-problems.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {FunctionLocalRateProblem, ViewTypeMap} from '../../../types/problems.ts';
import {GraphTangentSlopeCore} from './graph-tangent-slope/view.tsx';
import {InstantaneousRateCalculationCore} from './instantaneous-rate-calculation/view.tsx';
import {InstantaneousRateMeaningCore} from './instantaneous-rate-meaning/view.tsx';
import {LocalLinearMeaningCore} from './local-linear-meaning/view.tsx';
import {VariableRateMeaningCore} from './variable-rate-meaning/view.tsx';
import {VariableRateRuleCore} from './variable-rate-rule/view.tsx';

type ViewId = 'graph-tangent-slope' | 'instantaneous-rate-calculation' | 'instantaneous-rate-meaning'
    | 'variable-rate-rule' | 'variable-rate-meaning' | 'local-linear-meaning';

function payload<T extends ViewId>(viewId: T, data: ViewTypeMap[T], isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

function example(task: FunctionLocalRateProblem['task'], at = 2) {
    return functionLocalRate(task, 'cart', [7, -6, 1], [0, 6], at);
}

it.each([2, 3, 4])('gives the exact tangent slope in the solution at x = %d', at => {
    const data = example('tangent', at);
    const render = (solved: boolean) => renderToStaticMarkup(
        <GraphTangentSlopeCore config={{}} payload={payload('graph-tangent-slope', data, solved)} />);
    const question = render(false), solution = render(true);
    for (const html of [question, solution]) expect(html).toContain('Tangent through the marked contact');
    expect(question).not.toContain('Rise ÷ run =');
    expect(solution).toContain('Rise ÷ run =');
    expect(solution).toContain(at === 2 ? '<strong>−2</strong>' : at === 3 ? '<strong>0</strong>' : '<strong>2</strong>');
});

it('derives and evaluates a signed point rate with the correct units', () => {
    const data = example('instantaneous');
    const render = (solved: boolean) => renderToStaticMarkup(
        <InstantaneousRateCalculationCore config={{}} payload={payload('instantaneous-rate-calculation', data, solved)} />);
    expect(render(false)).not.toContain('Worked answer');
    expect(render(true)).toContain('m/s');
    expect(render(true)).toContain('−2');
});

it.each([[2, 'decreasing'], [3, 'zero instantaneous change'], [4, 'increasing']] as const)
    ('interprets the sign and units at t = %d', (at, direction) => {
        const data = example('instantaneous-meaning', at);
        const render = (solved: boolean) => renderToStaticMarkup(
            <InstantaneousRateMeaningCore config={{}} payload={payload('instantaneous-rate-meaning', data, solved)} />);
        expect(render(false)).not.toContain(direction);
        expect(render(true)).toContain(direction);
        expect(render(true)).toContain('m/s');
    });

it('presents the function in the question and supplies the time-varying rate in the answer', () => {
    const data = example('rate-rule');
    const render = (solved: boolean) => renderToStaticMarkup(
        <VariableRateRuleCore config={{}} payload={payload('variable-rate-rule', data, solved)} />);
    expect(render(false)).not.toContain('Worked answer');
    expect(render(true)).toContain('f′(t)');
    expect(render(true)).toContain('m/s');
});

it.each(['formula', 'graph'] as const)('interprets the selected %s derivative and reports both fastest times in a tie', format => {
    const data = example('rate-behavior');
    const render = (solved: boolean) => renderToStaticMarkup(
        <VariableRateMeaningCore config={{format}} payload={payload('variable-rate-meaning', data, solved)} />);
    for (const html of [render(false), render(true)]) expect(html.includes('<svg')).toBe(format === 'graph');
    expect(render(false)).not.toContain('its instantaneous rate is zero');
    expect(render(true)).toContain('its instantaneous rate is zero');
    expect(render(true)).toContain('t = 0 and t = 6');
});

it('uses exact near and far witnesses to justify the quadratic tangent error', () => {
    const data = example('linearization');
    const render = (solved: boolean) => renderToStaticMarkup(
        <LocalLinearMeaningCore config={{}} payload={payload('local-linear-meaning', data, solved)} />);
    expect(render(false)).not.toContain('quadratic correction');
    expect(render(true)).toContain('h = 0.25');
    expect(render(true)).toContain('h = 2');
    expect(render(true)).toContain('quadratic correction');
    expect(render(true)).toContain(' while the curve gives');
});
