import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PolynomialOperationRelationsGenerator} from '../../../../generators/algebra/polynomial-operation-relations/generator.ts';
import type {PolynomialOperationProblem} from '../../../../types/problems.ts';
import {PolynomialClosureExplanationCore} from './view.tsx';

const example: PolynomialOperationProblem = {symbol: 't', left: [3, 1], right: [-2, 1], operation: 'product',
    result: [-6, 1, 1], integerExamples: [-3, 2], integerResults: {sum: -1, difference: -5, product: -6}};

function render(data: PolynomialOperationProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<PolynomialClosureExplanationCore payload={{viewId: 'polynomial-closure-explanation',
        isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}}}/>);
}

describe('closure of integer-coefficient polynomials', () => {
    it.each(['sum', 'difference', 'product', 'closure'] as const)('accepts the complete %s generator output', relation => {
        const {data} = new PolynomialOperationRelationsGenerator().generate({relation});
        expect(render(data, false)).toContain('two arbitrary finite polynomials');
        expect(render(data, true)).toContain('finite sum of integer products');
    });
    it('requests a structural generalization for all three operations and leaves the argument open', () => {
        const question = render(example, false);
        expect(question).toContain('sum, difference and product');
        expect(question).toContain('integer coefficients');
        expect(question).toContain('nonnegative integers');
        expect(question).toContain('P(t)');
        expect(question).toContain('Q(t)');
        expect(question).not.toContain('finite sum of integer products');
        expect(question).not.toContain('−3 + 2 = −1');
    });
    it('connects the integer analogy to coefficient formulas, finite support and the zero case', () => {
        const solution = render(example, true);
        expect(solution).toContain('−3 + 2 = −1');
        expect(solution).toContain('−3 − 2 = −5');
        expect(solution).toContain('(−3) · 2 = −6');
        expect(solution).toContain('coefficients of absent powers to be 0');
        expect(solution).toContain('a<sub>k</sub> − b<sub>k</sub> in P − Q');
        expect(solution).toContain('i + j = k');
        expect(solution).toContain('finite sum of integer products');
        expect(solution).toContain('nonnegative integers at most m + n');
        expect(solution).toContain('zero polynomial');
        expect(() => render({...example, integerResults: {sum: 0, difference: -5, product: -6}}, true)).toThrow('exact polynomial and integer results');
    });
});
