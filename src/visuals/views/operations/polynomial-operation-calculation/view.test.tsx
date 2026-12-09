import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PolynomialOperationRelationsGenerator} from '../../../../generators/algebra/polynomial-operation-relations/generator.ts';
import type {PolynomialOperationProblem} from '../../../../types/problems.ts';
import {PolynomialOperationCalculationCore} from './view.tsx';

const example: PolynomialOperationProblem = {symbol: 'x', left: [3, 0, 2], right: [3, -1, 2], operation: 'difference',
    result: [0, 1], integerExamples: [3, -2], integerResults: {sum: 1, difference: 5, product: -6}};

function render(data: PolynomialOperationProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<PolynomialOperationCalculationCore payload={{viewId: 'polynomial-operation-calculation',
        isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}}}/>);
}

describe('polynomial coefficient calculations', () => {
    it.each(['sum', 'difference', 'product', 'closure'] as const)('accepts the complete %s generator output', relation => {
        const {data} = new PolynomialOperationRelationsGenerator().generate({relation});
        expect(render(data, false)).not.toContain('polynomial-result');
        expect(render(data, true)).toContain('polynomial-result');
    });

    it('subtracts every coefficient in the second polynomial, including the negative one', () => {
        const solution = render(example, true);
        expect(solution).toContain('0 − (−1)');
        expect(solution).toContain('2 − 2');
        expect(solution).toContain('3 − 3');
        expect(solution).toContain('data-role="polynomial-result"><i>x</i></p>');
        expect(render(example, false)).toContain('Subtract the polynomials');
    });

    it('shows all contributing term products at the matching power', () => {
        const solution = render({...example, operation: 'product', left: [2, -1], right: [3, 4], result: [6, 5, -4]}, true);
        expect(solution).toContain('2 · 4 + (−1) · 3');
        expect(solution).toContain('−4<i>x</i><sup>2</sup> + 5<i>x</i> + 6');
    });

    it('represents the zero polynomial after complete cancellation and rejects incorrect results', () => {
        const zero: PolynomialOperationProblem = {...example, right: example.left, result: [0]};
        expect(render(zero, true)).toContain('data-role="polynomial-result">0</p>');
        expect(() => render({...zero, result: [0, 0]}, true)).toThrow('valid coefficient vectors');
        expect(() => render({...zero, result: [7]}, false)).toThrow('valid coefficient vectors');
    });
});
