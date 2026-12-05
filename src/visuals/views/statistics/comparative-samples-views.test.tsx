import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {comparisonScenes, overlapComparison, populationComparison} from '../../../generators/statistics/comparative-samples/domain.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ComparativeSamplesProblem} from '../../../types/problems.ts';
import {ComparativePopulationInferenceCore} from './comparative-population-inference/view.tsx';
import {DistributionOverlapCore} from './distribution-overlap/view.tsx';

function payload<View extends 'distribution-overlap' | 'comparative-population-inference'>(viewId: View,
    data: ComparativeSamplesProblem, isSolutionView: boolean): ViewRenderPayload<View> {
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
        payload={payload('comparative-population-inference', descriptive, true)} />)).toThrow('Required field "sampling"');
});
