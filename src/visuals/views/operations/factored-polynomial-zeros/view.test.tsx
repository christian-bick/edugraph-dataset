import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {PolynomialFormsProblem} from '../../../../types/problems.ts';
import {polynomialIdentity} from '../../../../types/problem-guards/polynomial-identity.ts';
import {FactoredPolynomialZerosCore} from './view.tsx';

const example: PolynomialFormsProblem = {symbol: 'x', domain: 'real', sourceForm: 'factored', leadingCoefficient: -1,
    factors: [{kind: 'linear', root: 0, multiplicity: 2}, {kind: 'linear', root: -3, multiplicity: 1}],
    coefficients: [0, 0, -3, -1], realZeros: [-3, 0], identity: polynomialIdentity([0, 1], [0, -3, -1]),
    structuralRewrite: {kind: 'product-expansion'}, integerConsequence: {kind: 'factor-divisibility', specialization: null}};

const render = (data: PolynomialFormsProblem, isSolutionView: boolean) => renderToStaticMarkup(
    <FactoredPolynomialZerosCore payload={{viewId: 'factored-polynomial-zeros', isSolutionView, seed: 1, targetLabels: [],
        problem: {type: 'arithmetic', data, labels: []}}}/>);

it('asks for real zeros using the supplied factors and lists a repeated zero once in the solution', () => {
    const question = render(example, false);
    expect(question).toContain('Find the real zeros');
    expect(question).toContain('<i>x</i><sup>2</sup>');
    expect(question).toContain('(<i>x</i> + 3)');
    expect(question).not.toContain('data-role="real-zeros"');
    const solution = render(example, true);
    expect(solution).toContain('multiplicity is 2');
    expect(solution).toContain('The set of real zeros is {−3, 0}.');
    expect(render({...example, sourceForm: 'expanded'}, false)).toBe(question);
});

it('accounts for a strictly positive quadratic and accepts the empty zero set', () => {
    const positive: PolynomialFormsProblem = {symbol: 'u', domain: 'real', sourceForm: 'factored', leadingCoefficient: 2,
        factors: [{kind: 'positive-quadratic', linear: -2, constant: 4, discriminant: -12, multiplicity: 2}],
        coefficients: [32, -32, 24, -8, 2], realZeros: [], identity: polynomialIdentity([4, -2, 1], [8, -4, 2]),
        structuralRewrite: {kind: 'product-expansion'}, integerConsequence: {kind: 'factor-divisibility', specialization: null}};
    expect(render(positive, false)).not.toContain('no real zeros');
    const solution = render(positive, true);
    expect(solution).toContain('(−2)² − 4 · 4 = −12 &lt; 0');
    expect(solution).toContain('∅ (no real zeros)');
    expect(() => render({...positive, realZeros: [1]}, true)).toThrow('valid factors');
});
