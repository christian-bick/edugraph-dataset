import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {divideWithIntegerTerms, PolynomialDivisionRelationsGenerator} from '../../../generators/algebra/polynomial-division-relations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {isPolynomialDivision} from '../../../types/problem-guards/polynomial-division.ts';
import type {PolynomialDivisionProblem} from '../../../types/polynomial-division-problems.ts';
import type {PolynomialCoefficients} from '../../../types/polynomial-operation-problems.ts';
import {RemainderFactorExplanation, RemainderEvaluation, PolynomialFactorTest, PolynomialDivisionRewrite, sympyPolynomial} from './polynomial-divisibility.tsx';
import {Polynomial} from './polynomial-operation-display.tsx';

// (x+1)(x−2)(x+2) + (x+1): the original expression still excludes both −1 and 2.
function fixture(dividend: PolynomialCoefficients): PolynomialDivisionProblem {
    const divisor: PolynomialCoefficients = [-2, -1, 1];
    const linear = divideWithIntegerTerms(dividend, [1, 1]);
    return {dividend, divisor, ...divideWithIntegerTerms(dividend, divisor),
        roots: [{value: -1, multiplicity: 1}, {value: 2, multiplicity: 1}],
        linear: {input: -1, quotient: linear.quotient, valueAtInput: linear.remainder[0]}};
}
const sharedFactor = fixture([-3, -3, 1, 1]);
const nonfactor = fixture([-2, -3, 1, 1]);
const exactDivision = fixture([-4, -4, 1, 1]);

it('explains the universal equivalence and separately demonstrates substitution at a signed input', () => {
    const explanation = renderToStaticMarkup(<RemainderFactorExplanation data={sharedFactor} answer/>);
    expect(explanation).toContain('Conversely');
    expect(explanation).toContain('p(a) = (a − a)q(a) + r = r');
    const question = renderToStaticMarkup(<RemainderEvaluation data={nonfactor} answer={false}/>);
    const solution = renderToStaticMarkup(<RemainderEvaluation data={nonfactor} answer/>);
    expect(question).not.toContain('remainder of 1');
    expect(solution).toContain('remainder of 1');
    expect(solution).toContain('(−1)');
});

it('treats a negative factor claim as nonzero without inferring an exact value', () => {
    const question = renderToStaticMarkup(<PolynomialFactorTest data={nonfactor} direction="from-factor" answer={false}/>);
    expect(question).toContain('does not divide');
    expect(question).not.toContain('≠ 0');
    expect(renderToStaticMarkup(<PolynomialFactorTest data={nonfactor} direction="from-factor" answer/>)).toContain('≠ 0');
    expect(renderToStaticMarkup(<PolynomialFactorTest data={sharedFactor} direction="from-value" answer/>)).toContain('is a factor');
});

it.each([false, true])('keeps both original exclusions after partial and full cancellation, digital = %s', digital => {
    for (const data of [sharedFactor, exactDivision]) {
        const question = renderToStaticMarkup(<PolynomialDivisionRewrite data={data} digital={digital} answer={false}/>);
        const solution = renderToStaticMarkup(<PolynomialDivisionRewrite data={data} digital={digital} answer/>);
        expect(question.includes('domain=QQ')).toBe(digital);
        expect(question).not.toContain('x ≠ −1');
        expect(solution).toContain('x ≠ −1 and x ≠ 2');
        expect(solution.includes('Quotient term')).toBe(!digital);
        expect(solution.includes('remainder is zero')).toBe(data === exactDivision);
    }
});

it('gives each subtraction and its result separate full lines for a long division trace', () => {
    setSeed(800221299);
    const {data} = new PolynomialDivisionRelationsGenerator().generate({relation: 'rational-decomposition'});
    expect(data.dividend).toEqual([81, -90, -60, 45, -6]);
    const html = renderToStaticMarkup(<PolynomialDivisionRewrite data={data} digital={false} answer/>);
    const rows = [...html.matchAll(/<li>(.*?)<\/li>/g)].map(match => match[1]);
    const poly = (values: PolynomialCoefficients) => renderToStaticMarkup(<Polynomial values={values} symbol="x"/>);
    expect(rows).toEqual(data.steps.map(({quotientTerm, before, subtrahend, after}) =>
        `<p><strong>Quotient term</strong> ${poly(quotientTerm)}</p><p>(${poly(before)}) − (${poly(subtrahend)})</p><p>= ${poly(after)}</p>`));
});

it('formats valid CAS syntax for powers, negatives, gaps, products, constants and zero', () => {
    expect(sympyPolynomial([0])).toBe('0');
    expect(sympyPolynomial([-2, 1, 0, -3])).toBe('-3*x**3 + x - 2');
    expect(sympyPolynomial([0, -1])).toBe('-x');
    expect(sympyPolynomial([3])).toBe('3');
});

it.each([null, {...sharedFactor, roots: [{value: -1, multiplicity: 1}]}, {...sharedFactor, roots: []},
    {...sharedFactor, remainder: [0]}, {...sharedFactor, steps: []}, {...sharedFactor, linear: {...sharedFactor.linear, valueAtInput: 1}},
    {...sharedFactor, steps: [{...sharedFactor.steps[0], after: sharedFactor.dividend}]},
    {...sharedFactor, steps: [{...sharedFactor.steps[0], quotientTerm: [0, Number.MAX_SAFE_INTEGER]}]}
])('rejects an incorrect quotient trace, linear evaluation or incomplete original domain', data => {
    expect(isPolynomialDivision(data)).toBe(false);
    expect(() => renderToStaticMarkup(<PolynomialDivisionRewrite data={data as PolynomialDivisionProblem} digital={false} answer/>)).toThrow();
});
