import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {QuadraticFeatureRecordsProblem} from '../../../../types/quadratic-feature-records.ts';
import {QuadraticRuleRecoveryCore} from './view.tsx';

const data = {kind: 'quadratic-feature-records', feature: 'extremum', scale: -2, vertex: {x: -1, y: 8},
    zeros: [-3, 1], scaleInput: 0, verificationInput: -3} as const;
function render(problem: QuadraticFeatureRecordsProblem, source: 'table' | 'graph', isSolutionView: boolean): string {
    return renderToStaticMarkup(<QuadraticRuleRecoveryCore config={{source}} payload={{viewId: 'quadratic-rule-recovery',
        problem: {type: 'arithmetic', data: problem, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each(['table', 'graph'] as const)('derives a non-unit scale from the %s and checks another observation independently', source => {
    const question = render(data, source, false);
    expect(question).not.toContain('data-role="recovered-rule"');
    expect(question).toContain(source === 'table' ? 'data-role="quadratic-records"' : 'role="img"');
    expect(question).toContain('x = 0 to find a');
    expect(question).toContain('x = −3');
    const solution = render(data, source, true);
    expect(solution).toContain('f(x) = −2(x + 1)² + 8');
    expect(solution).toContain('(6 − 8) ÷ 1² = −2');
    expect(solution).toContain('−2 × (−2)² + 8 = 0');
});

it('rejects a producer profile for finding zeros', () => {
    expect(() => render({...data, feature: 'zeros'}, 'table', false)).toThrow('quadratic vertex');
});
