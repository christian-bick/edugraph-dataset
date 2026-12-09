import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {BinomialExpansionProblem} from '../../../../types/problems.ts';
import {binomialTerms} from '../../../../types/problem-guards/binomial-expansion.ts';
import {BinomialExpansionExecutionCore} from './view.tsx';

const cube: BinomialExpansionProblem = {power: 3, first: {coefficient: 2, symbol: 'x'}, second: {coefficient: -1, symbol: 'y'},
    terms: binomialTerms(3, 2, -1)};
const render = (data: BinomialExpansionProblem, isSolutionView: boolean) => renderToStaticMarkup(
    <BinomialExpansionExecutionCore payload={{viewId: 'binomial-expansion-execution', isSolutionView,
        seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}}}/>);

describe('executing a binomial expansion', () => {
    it('withholds the expansion and gives all signed terms and the Pascal row in the solution', () => {
        const question = render(cube, false);
        const solution = render(cube, true);
        expect(question).toContain('(2<i>x</i> − <i>y</i>)<sup>3</sup>');
        expect(question).not.toContain('expanded-binomial');
        expect(question).not.toContain('Pascal row');
        expect(solution).toContain('Pascal row 3</th><td>1</td><td>3</td><td>3</td><td>1</td>');
        expect(solution).toContain('8<i>x</i><sup>3</sup> − 12<i>x</i><sup>2</sup><i>y</i> + 6<i>x</i><i>y</i><sup>2</sup> − <i>y</i><sup>3</sup>');
    });
    it('supports a negative first factor and the first positive exponent', () => {
        const linear: BinomialExpansionProblem = {power: 1, first: {coefficient: -1, symbol: 'x'}, second: {coefficient: 3, symbol: 'y'},
            terms: binomialTerms(1, -1, 3)};
        const solution = render(linear, true);
        expect(solution).toContain('(−<i>x</i> + 3<i>y</i>)<sup>1</sup>');
        expect(solution).toContain('−<i>x</i> + 3<i>y</i></span>');
    });
    it('rejects broken coefficient, index and power witnesses', () => {
        expect(() => render({...cube, terms: cube.terms.slice(0, 3)}, false)).toThrow('complementary exponent');
        for (const altered of [{secondExponent: 7}, {binomialCoefficient: 8}, {coefficient: 12}, {index: 0}]) {
            expect(() => render({...cube, terms: cube.terms.map(t => t.index === 1 ? {...t, ...altered} : t)}, true)).toThrow('complementary exponent');
        }
    });
});
