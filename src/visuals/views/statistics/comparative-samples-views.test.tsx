import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {comparisonScenes, overlapComparison, populationComparison} from '../../../generators/statistics/comparative-samples-domain.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {IndependentPopulationComparisonProblem, ViewTypeMap} from '../../../types/problems.ts';
import {ComparativePopulationInferenceCore} from './comparative-population-inference/view.tsx';
import {DistributionOverlapCore} from './distribution-overlap/view.tsx';

function payload<View extends 'distribution-overlap' | 'comparative-population-inference'>(viewId: View,
    data: ViewTypeMap[View], isSolutionView: boolean): ViewRenderPayload<View> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'statistics', data, labels: []}};
}

it('preserves both groups and their one-dot-per-record aligned axes while withholding the arithmetic outcome', () => {
    const data = overlapComparison(comparisonScenes[2]!, 'mean-mad', 1, 1, false);
    const question = renderToStaticMarkup(<DistributionOverlapCore payload={payload('distribution-overlap', data, false)} />);
    const solution = renderToStaticMarkup(<DistributionOverlapCore payload={payload('distribution-overlap', data, true)} />);
    const ticks = [...question.matchAll(/data-plot-tick="(\d+)"/g)].map(match => match[1]);
    expect(ticks.slice(0, 11)).toEqual(ticks.slice(11));
    expect(question.match(/data-recorded-value=/g)).toHaveLength(16);
    expect(question).toContain('mean absolute deviation (MAD)');
    expect(question).not.toContain('spread-scaled-gap');
    expect(question).not.toContain('simple-random-sample-evidence');
    expect(solution).toContain('4 - 3 = 1');
    expect(solution).toContain('1 ÷ (3/2) = 2/3');
    expect(solution).toContain('Both groups have dots at 2, 5 letters.');
});

it('uses median and IQR for an independently labeled case with separated distributions', () => {
    const data = overlapComparison(comparisonScenes[2]!, 'median-iqr', 5, 0, true);
    const solution = renderToStaticMarkup(<DistributionOverlapCore payload={payload('distribution-overlap', data, true)} />);
    expect(solution).toContain('interquartile range (IQR)');
    expect(solution).not.toContain('(MAD)');
    expect(solution).toContain('5 ÷ 2 = 5/2');
    expect(solution).toContain('occupy separate parts');
});

it.each(['mean-mad', 'median-iqr'] as const)('shows both complete frames and compares centers and spreads in a tentative %s inference', statistics => {
    const data = populationComparison(comparisonScenes[2]!, statistics, 3, false, () => 0);
    const question = renderToStaticMarkup(<ComparativePopulationInferenceCore payload={payload('comparative-population-inference', data, false)} />);
    const solution = renderToStaticMarkup(<ComparativePopulationInferenceCore payload={payload('comparative-population-inference', data, true)} />);
    expect(question).toContain('one labeled slip for every member');
    expect(question).toContain('without putting them back');
    expect(question.match(/8 drawn at random from 16 members/g)).toHaveLength(2);
    expect(question).not.toContain('population-conclusion');
    expect(question).not.toContain('comparison-dot-plot');
    expect(solution).toContain('higher for Words on List B');
    expect(solution).toContain('spreads');
    expect(solution).toContain('Another draw can give different results.');
});

it('keeps equal centers inconclusive and rejects descriptive cases as population evidence', () => {
    const equal = populationComparison(comparisonScenes[0]!, 'mean-mad', 0, false, () => 0);
    const descriptive = overlapComparison(comparisonScenes[0]!, 'mean-mad', 2, 1, false);
    const solution = renderToStaticMarkup(<ComparativePopulationInferenceCore payload={payload('comparative-population-inference', equal, true)} />);
    expect(solution).toContain('equal sample centers give no clear direction');
    expect(() => renderToStaticMarkup(<ComparativePopulationInferenceCore
        payload={payload('comparative-population-inference', descriptive as unknown as IndependentPopulationComparisonProblem, true)} />)).toThrow('Required field "sampling"');
});

it.each(['mean-mad', 'median-iqr'] as const)('leaves unequal centers inconclusive when the %s gap is below both spreads', statistics => {
    const otherDraws = statistics === 'mean-mad' ? [0, 0, 0, 0, 0, 0, 0, 1] : Array<number>(8).fill(2);
    const draws = [...Array<number>(8).fill(0), ...otherDraws];
    const data = populationComparison(comparisonScenes[2]!, statistics, 0, false, () => draws.shift()!);
    expect(data.centerOrder).toBe(-1);
    expect(data.gapToSpreadOrders).toEqual([-1, -1]);
    const solution = renderToStaticMarkup(<ComparativePopulationInferenceCore payload={payload('comparative-population-inference', data, true)} />);
    expect(solution).toContain('The center gap is smaller than both sample spreads.');
    expect(solution).toContain('There is no clear evidence');
    expect(solution).not.toContain('tends to be higher for');
});

it('requires the center gap to reach the larger spread and includes equality at the boundary', () => {
    const draws = [...Array<number>(8).fill(0), 0, 0, 0, 0, 2, 2, 8, 8];
    const unclear = populationComparison(comparisonScenes[2]!, 'mean-mad', 0, false, () => draws.shift()!);
    const boundary = populationComparison(comparisonScenes[2]!, 'mean-mad', 1, false, () => 0);
    expect(unclear.gapToSpreadOrders).toEqual([1, -1]);
    expect(boundary.gapToSpreadOrders).toEqual([0, 0]);
    const renderSolution = (data: IndependentPopulationComparisonProblem) =>
        renderToStaticMarkup(<ComparativePopulationInferenceCore payload={payload('comparative-population-inference', data, true)} />);
    expect(renderSolution(unclear)).toContain('The gap between centers is smaller than the larger sample spread. There is no clear evidence');
    expect(renderSolution(boundary)).toContain('The center gap is at least as large as both sample spreads. The samples suggest that word length tends to be higher for Words on List B.');
});
