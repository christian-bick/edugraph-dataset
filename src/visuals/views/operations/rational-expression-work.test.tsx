import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {isRationalExpressionOperation, rationalExpressionOperations, splitPolynomial} from '../../../types/problem-guards/rational-expression-operation.ts';
import type {RationalExpressionOperationProblem, RationalOperation} from '../../../types/rational-expression-operation-problems.ts';
import {RationalExpressionCalculation, RationalExpressionClosure} from './rational-expression-work.tsx';

// (x−3)/(x−1) and (x−3)/(x−2) both exist at x=3; division does not.
const left = {numerator: splitPolynomial([3]), denominator: splitPolynomial([1])};
const right = {numerator: splitPolynomial([3]), denominator: splitPolynomial([2])};
const example = {input: 5, left: [2, 4], right: [2, 3]} as const;
const data: RationalExpressionOperationProblem = {left, right, operation: 'quotient', ...rationalExpressionOperations(left, right), example};

it('retains the two original poles and the cancelled divisor zero independently', () => {
    expect(isRationalExpressionOperation(data)).toBe(true);
    expect(data.results.quotient).toMatchObject({cancelled: [-3, 1], numerator: [-2, 1], denominator: [-1, 1], excludedInputs: [1, 2, 3]});
    expect(data.results.product.excludedInputs).toEqual([1, 2]);
    const question = renderToStaticMarkup(<RationalExpressionCalculation data={data} answer={false}/>);
    const solution = renderToStaticMarkup(<RationalExpressionCalculation data={data} answer/>);
    expect(question).not.toContain('x ≠ 3');
    expect(solution).toContain('Multiply by the reciprocal');
    expect(solution).toContain('x ≠ 1, x ≠ 2, x ≠ 3');
    expect(solution).toContain('Cancel the common factor');
});

it.each(['sum', 'difference', 'product'] as const)('shows the operation-specific setup for %s', operation => {
    const html = renderToStaticMarkup(<RationalExpressionCalculation data={{...data, operation}} answer/>);
    expect(html).toContain(operation === 'product' ? 'Multiply the numerators' : 'common denominator');
    if (operation === 'difference') expect(html).toContain(') − (');
});

it('simplifies a zero difference to zero while preserving a hole', () => {
    const witness = rationalExpressionOperations(left, left).results.difference;
    expect(witness).toMatchObject({numerator: [0], denominator: [1], cancelled: [-1, 1], excludedInputs: [1]});
});

it('explains general closure independently of the numerical illustration', () => {
    const question = renderToStaticMarkup(<RationalExpressionClosure data={data} answer={false}/>);
    expect(question).toContain('arbitrary polynomials');
    expect(question).not.toContain('AD − BC');
    const solution = renderToStaticMarkup(<RationalExpressionClosure data={data} answer/>);
    for (const text of ['AD + BC', 'AD − BC', 'AC', 'BC', 'nonzero expression', 'integer', 'B(x) ≠ 0', 'D(x) ≠ 0', 'C(x) ≠ 0']) expect(solution).toContain(text);
});

it.each([{}, {...data, example: {...example, input: 1}}, {...data, operation: 'unknown' as RationalOperation},
    {...data, left: {...left, denominator: splitPolynomial([])}}, {...data, right: {...right, numerator: splitPolynomial([1])}},
    {...data, results: {...data.results, quotient: {...data.results.quotient, excludedInputs: [1, 3]}}},
    {...data, common: {...data.common, rightNumerator: [17]}}, {...data, example: {...example, right: [0, 0]}}
])('rejects inconsistent original domains, scaled numerators and numerical analogy', invalid => {
    expect(isRationalExpressionOperation(invalid)).toBe(false);
    expect(() => renderToStaticMarkup(<RationalExpressionCalculation data={invalid as RationalExpressionOperationProblem} answer/>)).toThrow();
});
