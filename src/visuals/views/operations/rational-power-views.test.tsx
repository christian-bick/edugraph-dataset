import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {RenderPayload, AbstractProblem} from '../../../types/ml-engine.ts';
import type {RealRationalPowerProblem} from '../../../types/problems.ts';
import {RadicalRationalPowerRewrite} from './radical-rational-power-rewrite/view.tsx';
import {RationalExponentDefinitionExplanation} from './rational-exponent-definition-explanation/view.tsx';

function payload(
    viewId: 'radical-rational-power-rewrite' | 'rational-exponent-definition-explanation',
    data: RealRationalPowerProblem,
    isSolutionView: boolean
): RenderPayload<AbstractProblem<RealRationalPowerProblem>> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it('explains why a negative base with odd index has a unique real root', () => {
    const data: RealRationalPowerProblem = {
        base: {kind: 'variable', symbol: 't', domain: 'negative'},
        exponent: {numerator: -2, denominator: 3},
        rewrite: {kind: 'rational-power-to-radical'}
    };
    const question = renderToStaticMarkup(<RationalExponentDefinitionExplanation
        payload={payload('rational-exponent-definition-explanation', data, false)} />);
    const solution = renderToStaticMarkup(<RationalExponentDefinitionExplanation
        payload={payload('rational-exponent-definition-explanation', data, true)} />);
    expect(question).toContain('Explain in words');
    expect(question).toContain('<mroot>');
    expect(question).not.toContain('exactly one real root');
    expect(solution).toContain('exactly one real root');
    expect(solution).toContain('negative exponent makes it a reciprocal');
});

it('retains the original domain when a product simplifies to the zero power', () => {
    const data: RealRationalPowerProblem = {
        base: {kind: 'variable', symbol: 'x', domain: 'negative'},
        exponent: {numerator: -1, denominator: 3},
        rewrite: {kind: 'combine-rational-powers', radicalIndex: 3, combined: {numerator: 0, denominator: 1}}
    };
    const question = renderToStaticMarkup(<RadicalRationalPowerRewrite
        payload={payload('radical-rational-power-rewrite', data, false)} />);
    const solution = renderToStaticMarkup(<RadicalRationalPowerRewrite
        payload={payload('radical-rational-power-rewrite', data, true)} />);
    expect(question).toContain('x &lt; 0');
    expect(question).not.toContain('<msup><mi>x</mi><mn>0</mn></msup>');
    expect(solution).toContain('<msup><mi>x</mi><mn>0</mn></msup>');
    expect(solution).toContain('x &lt; 0');
});
