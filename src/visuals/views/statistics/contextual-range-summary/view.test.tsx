import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildNumericalDataProblem} from '../../../../generators/statistics/numerical-data-helpers.ts';
import {numericalDataInput, numericalRelationSets} from '../../../../generators/statistics/numerical-data-inputs.ts';
import type {NumericalDataProblem} from '../../../../types/problems.ts';
import {ContextualRangeSummaryCore} from './view.tsx';

function render(data: NumericalDataProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<ContextualRangeSummaryCore payload={{viewId: 'contextual-range-summary',
        problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('keeps unsorted signed observations in the question and explains both endpoints in the same unit', () => {
    const data = buildNumericalDataProblem(numericalDataInput(numericalRelationSets.range, 5));
    const question = render(data, false);
    expect(question).toContain('Put the observations in order');
    expect(question).toContain('Recorded value (degrees Celsius)');
    expect(question).not.toContain('data-role="range-proof"');
    const answer = render(data, true);
    expect(answer).toContain('data-role="ordered-observations">-5, -4, -4, -3, -3, -2, 6');
    expect(answer).toContain('Least recorded value: -5 degrees Celsius');
    expect(answer).toContain('Greatest recorded value: 6 degrees Celsius');
    expect(answer).toContain('6 - (-5) = 11 degrees Celsius');
    expect(answer).toContain('11 degrees Celsius higher');
});

it('explains identical values and rejects unrelated numerical proofs', () => {
    const identical = buildNumericalDataProblem(numericalDataInput(numericalRelationSets.range, 6));
    expect(render(identical, true)).toContain('observed spread is zero');
    const mean = buildNumericalDataProblem(numericalDataInput(numericalRelationSets.mean, 6));
    expect(() => render(mean, true)).toThrow('verified range proof');
});
