import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {binomialTerms} from '../../../../types/problem-guards/binomial-expansion.ts';
import {BinomialExpansionInterpretationCore} from './view.tsx';

function render(isSolutionView: boolean, n: number) {
    return renderToStaticMarkup(<BinomialExpansionInterpretationCore payload={{viewId: 'binomial-expansion-interpretation',
        isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', labels: [],
            data: {power: n, first: {coefficient: 2, symbol: 'x'}, second: {coefficient: -1, symbol: 'y'}, terms: binomialTerms(n, 2, -1)}}}}/>);
}
it('supplies a term rule but requests a general interpretation and the two endpoints', () => {
    const question = render(false, 3);
    expect(question).toContain('n choose k');
    expect(question).toContain('<i>a</i><sup>n−k</sup><i>b</i><sup>k</sup>');
    expect(question).toContain('what the binomial coefficient counts');
    expect(question).toContain('first and last terms');
    expect(question).not.toContain('end coefficients are 1');
    expect(question).not.toContain('−12<i>x</i>');
});
it('explains the range of k, complementary powers and both extremes before interpreting a concrete term', () => {
    const solution = render(true, 3);
    expect(solution).toContain('every positive integer');
    expect(solution).toContain('the index runs from 0 to');
    expect(solution).toContain('binomial coefficient counts those choices');
    expect(solution).toContain('the powers always sum to');
    expect(solution).toContain('Both end coefficients are 1');
    expect(solution).toContain('−12<i>x</i><sup>2</sup><i>y</i>');
    expect(render(true, 2)).toContain('first term 1 time');
});
