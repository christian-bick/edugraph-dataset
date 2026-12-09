import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {SquareMatrixInvertibilityProblem} from '../../../types/problems.ts';
import {isSquareMatrixInvertibility, multiplyExactMatrices, squareMatrixCase} from '../../../types/problem-guards/square-matrix.ts';
import {matrixInverseTranscript, MatrixInverseComputation, MatrixInvertibilityInfer} from './matrix-invertibility-tasks.tsx';

const small = squareMatrixCase([[2,1],[1,3]]);
const large = squareMatrixCase([[1,0,1],[0,2,2],[0,0,0]], [1,1,-1]);
const data = {twoByTwo: small, higherOrder: large};
const singularSmall = squareMatrixCase([[2,4],[1,2]], [-2,1]);
const invertibleLarge = squareMatrixCase([[1,2,0],[0,2,1],[0,0,-1]]);

it.each([data,{twoByTwo: singularSmall,higherOrder: invertibleLarge}])('makes both directions of the determinant criterion visible for each status', value => {
    const invertible = value.twoByTwo.kind === 'invertible';
    for (const premise of ['determinant','invertibility'] as const) {
        const question = renderToStaticMarkup(<MatrixInvertibilityInfer data={value} premise={premise} answer={false}/>);
        expect(question).not.toContain('exactly when');
        expect(question).toContain(premise === 'determinant' ? 'You are given det(A)' : 'You are given that A');
        const solution = renderToStaticMarkup(<MatrixInvertibilityInfer data={value} premise={premise} answer/>);
        expect(solution).toContain('exactly when');
        expect(solution).toContain(premise === 'determinant' ? (invertible ? 'has a multiplicative inverse' : 'has no multiplicative inverse')
            : (invertible ? 'det(A) ≠ 0' : 'det(A) = 0'));
    }
});
it('uses a hand determinant, exact inverse entries and an identity check for order two', () => {
    const question = renderToStaticMarkup(<MatrixInverseComputation data={data} tool={false} answer={false}/>);
    const solution = renderToStaticMarkup(<MatrixInverseComputation data={data} tool={false} answer/>);
    expect(question).toContain('(2 × 2)');
    expect(question).not.toContain('Exact inverse');
    for (const t of ['3/5','−1/5','2/5','Adjugate of A','Identity matrix']) expect(solution).toContain(t);
    expect(solution).not.toContain('SymPy');
    const singular = renderToStaticMarkup(<MatrixInverseComputation data={{twoByTwo: singularSmall,higherOrder: large}} tool={false} answer/>);
    expect(singular).toContain('Nonzero column vector');
});
it.each([large,invertibleLarge])('shows an executable symbolic transcript or singularity message for order three', a => {
    const question = renderToStaticMarkup(<MatrixInverseComputation data={{twoByTwo: small,higherOrder: a}} tool answer={false}/>);
    expect(question).toContain('(3 × 3)');
    expect(question).not.toContain('A.inv()');
    const solution = renderToStaticMarkup(<MatrixInverseComputation data={{twoByTwo: small,higherOrder: a}} tool answer/>);
    expect(solution).toContain('A.inv()');
    expect(matrixInverseTranscript(a)).toContain(a.kind === 'singular' ? '\nSingular matrix' : '\n(True, True)');
});
it('supports checking rational inverse products with a conformable column vector', () => {
    if (small.kind !== 'invertible') throw new Error('Expected the invertible fixture.');
    expect(multiplyExactMatrices(small.inverse, [[{numerator: 5,denominator: 1}],[{numerator: 5,denominator: 1}]]))
        .toEqual([[{numerator: 2,denominator: 1}],[{numerator: 1,denominator: 1}]]);
    expect(() => multiplyExactMatrices(small.inverse,[[{numerator: 3,denominator: 1}]])).toThrow('conformable');
});
it.each([{}, {...data,twoByTwo: large}, {...data,higherOrder: small}, {...data,twoByTwo: {...small,determinant: -5}},
    {...data,twoByTwo:{...small,adjugate:[[1,0],[0,1]]}}, {...data,twoByTwo:{...small,leftIdentity:[]}},
    {...data,higherOrder:{...large,nullVector:[1,0,0]}}, {...data,higherOrder:{...large,image:[1,0,0]}},
    {...data,higherOrder:{...large,nullVector:[0,0,0]}}, {...data,twoByTwo:{...small,entries:[[Number.MAX_SAFE_INTEGER,0],[0,2]]}}])(
        'rejects invalid determinants, inverse products, null evidence and incorrect order', invalid => {
            expect(isSquareMatrixInvertibility(invalid)).toBe(false);
            expect(() => renderToStaticMarkup(<MatrixInverseComputation data={invalid as SquareMatrixInvertibilityProblem} tool={false} answer/>)).toThrow();
        });
