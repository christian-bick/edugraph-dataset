import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {buildHypothesisTestReport} from '../../../types/problem-guards/hypothesis-test-report.ts';
import {ExplainTestErrorsCore} from './explain-test-errors/view.tsx';
import {InterpretTestDecisionCore} from './interpret-test-decision/view.tsx';

const q = (n: number, d: number) => affineScalar(BigInt(n), BigInt(d));
const example = {context: 'spinner', trials: 6, nullRate: q(1, 2), alternativeRate: q(3, 4), level: q(1, 8)} as const;

it.each([[4, 'Fail to reject'], [5, 'Reject'], [6, 'Reject']] as const)(
    'shows the observed count %i and interprets the exact %s decision only in Solution Mode', (observed, decision) => {
        const data = buildHypothesisTestReport({...example, observed});
        const render = (isSolutionView: boolean) => renderToStaticMarkup(<InterpretTestDecisionCore payload={{
            problem: {type: 'statistics', data, labels: []}, viewId: 'interpret-test-decision', targetLabels: [], seed: 1, isSolutionView
        }} />);
        const q = render(false), s = render(true);
        expect(q).toContain('The exact p-value is');
        expect(q).not.toContain('data-role="test-decision"');
        expect(s).toContain('data-role="test-p-value-work"');
        expect(s).toContain(decision + ' H');
        expect(s).toContain(`P(X ≥ ${observed} | p = 1/2)`);
        expect(s).toContain(observed === 4 ? 'insufficient evidence' : 'gives evidence');
    }
);
it('shows actual Type I and Type II errors for different true rates and verifies the complement', () => {
    const data = buildHypothesisTestReport({...example, observed: 5});
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<ExplainTestErrorsCore payload={{
        problem: {type: 'statistics', data, labels: []}, viewId: 'explain-test-errors', targetLabels: [], seed: 1, isSolutionView
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain('X ≥ 5');
    expect(q).toContain('7/64');
    expect(q).toContain('1909/4096');
    expect(q).not.toContain('2187/4096');
    expect(s).toContain('If the true rate is 1/2');
    expect(s).toContain('If the true rate is 3/4');
    expect(s).toContain('P(X ≥ 5 | p = 1/2)');
    expect(s).toContain('P(X &lt; 5 | p = 3/4)');
    expect(s).toContain('Power = 1 − 1909/4096 = 2187/4096');
    expect(s).toContain('P(X ≥ 5 | p = 3/4)');
});
