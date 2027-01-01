import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildNumericalDataProblem, type NumericalDataBuildInput} from '../../../../generators/statistics/numerical-data-helpers.ts';
import {literalConstantInput, literalOddRecordInput} from '../numerical-distribution-fixtures.ts';
import {ReadDistributionPlotCore} from './view.tsx';

function render(input: NumericalDataBuildInput, isSolutionView: boolean) {
    const data = buildNumericalDataProblem(input);
    return renderToStaticMarkup(<ReadDistributionPlotCore config={{plot: 'box-plot'}} payload={{
        viewId: 'read-distribution-plot', isSolutionView, seed: 1, targetLabels: [], problem: {type: 'statistics', data, labels: []}
    }} />);
}

it('marks a zero-width box and leaves the common quartile value for the learner to read', () => {
    const question = render(literalConstantInput, false);
    expect(question).toContain('data-role="coincident-box-guide"');
    expect(question).toContain('Read the lower quartile, median and upper quartile from the scale');
    expect(question).not.toContain('all equal');

    const solution = render(literalConstantInput, true);
    expect(solution).toContain('all equal <strong>3 centimeters</strong>');
    expect(solution).toContain('The whisker ends also coincide at this value');
});

it('leaves the ordinary box and median marks on display when the quartiles differ', () => {
    const question = render(literalOddRecordInput, false);
    expect(question).toContain('Read the median and the two edges of the box');
    expect(question).not.toContain('coincident-box-guide');
});
