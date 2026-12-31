import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {PrimeFactorizationProblem} from '../../../../types/problems.ts';
import {NumbersPrimeFactorizationCore} from './view.tsx';

const render = (isSolutionView: boolean, factors: PrimeFactorizationProblem['factors'] = [2, 2, 3, 3]) =>
    renderToStaticMarkup(<NumbersPrimeFactorizationCore config={{}} payload={{
        problem: {type: 'arithmetic', data: {kind: 'prime-factorization', composite: 36, factors}, labels: []},
        viewId: 'numbers-prime-factorization', targetLabels: [], seed: 1, isSolutionView
    }} />);

it('withholds the factors and then writes the product with every repeated prime', () => {
    expect(render(false)).toContain('Write 36 as a product of prime numbers.');
    expect(render(false)).not.toContain('prime-product');
    expect(render(true)).toContain('2 × 2 × 3 × 3 = 36');
    expect(render(true)).toContain('2 appears twice and 3 appears twice.');
});

it('rejects a multiplication that uses a composite or omits a factor', () => {
    expect(() => render(true, [2, 2, 9])).toThrow('exact prime factors');
    expect(() => render(true, [2, 3, 3])).toThrow('exact prime factors');
});
