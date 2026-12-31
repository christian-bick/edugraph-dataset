import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildNumericalPowerExpressionProblem} from '../../../../generators/arithmetic/numerical-power-helpers.ts';
import type {NumericalPowerExpressionProblem} from '../../../../types/problems.ts';
import {powerProductFirstOracle, powerZeroOracle} from '../numerical-power-expression-fixtures.ts';
import {PowerFactorExplanationCore} from './view.tsx';

const power = buildNumericalPowerExpressionProblem({id: 'power', kind: 'power', exponent: 4,
    base: {id: 'base', kind: 'number', value: {numerator: 3, denominator: 1}, notation: {kind: 'integer', numeral: '3'}}},
{domain: 'rational', maximumAbsoluteValue: {numerator: 100, denominator: 1}, maximumDepth: 3, maximumExponent: 6, maximumNodes: 3});

function render(data: NumericalPowerExpressionProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<PowerFactorExplanationCore payload={{viewId: 'power-factor-explanation',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('retains the given power and withholds the equal-factor expansion and explanation', () => {
    const html = render(power, false);
    expect(html).toContain('data-literal-notation="3"');
    expect(html).toContain('data-role="power-exponent">4</sup>');
    expect(html).toContain('Explain which number repeats and how many copies of it you use');
    expect(html).not.toContain('data-role="equal-factors"');
    expect(html).not.toContain('data-role="factor-explanation"');
});

it('shows the exact product and explains the distinct roles of its base and exponent', () => {
    const html = render(power, true);
    expect(html).toContain('data-role="equal-factors">3 × 3 × 3 × 3</span>');
    expect(html).toContain('The base 3 is the factor that repeats');
    expect(html).toContain('The exponent 4 tells you to use 4 copies');
});

it('rejects a compound expression or a zero-exponent power', () => {
    expect(() => render(powerProductFirstOracle, true)).toThrow('one exact power');
    expect(() => render(powerZeroOracle, true)).toThrow('nontrivial positive integer base');
});
