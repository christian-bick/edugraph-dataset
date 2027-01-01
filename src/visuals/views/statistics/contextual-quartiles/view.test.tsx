import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildNumericalDataProblem} from '../../../../generators/statistics/numerical-data-helpers.ts';
import {numericalDataInput, numericalRelationSets} from '../../../../generators/statistics/numerical-data-inputs.ts';
import {distributionUnit, distributionValue} from '../numerical-distribution-format.tsx';
import {ContextualQuartilesCore} from './view.tsx';

it.each([0, 2, 4, 5, 6, 8])('uses the existing exact half summaries for source %i', selection => {
    const data = buildNumericalDataProblem(numericalDataInput(numericalRelationSets.quartiles, selection));
    const render = (solved: boolean) => renderToStaticMarkup(<ContextualQuartilesCore payload={{
        viewId: 'contextual-quartiles', problem: {type: 'statistics', data, labels: []}, seed: 101, targetLabels: [], isSolutionView: solved
    }} />);
    const q = render(false), s = render(true);
    expect(q.match(/data-role="quartile-given-observation"/g)).toHaveLength(data.records.length);
    expect(q).toContain(distributionUnit(data.study));
    expect(q).not.toContain('lower-quartile-work');
    expect(s).toContain('ordered-quartile-observations');
    expect(s).toContain('lower-quartile-work');
    expect(s).toContain('upper-quartile-work');
    expect(s).toContain('quartile-context-meaning');
    expect(s).toContain(`Q1 = ${distributionValue(data.summary.quartiles.q1)}`);
    expect(s).toContain(`Q3 = ${distributionValue(data.summary.quartiles.q3)}`);
    expect(s.includes('Leave that one observation out')).toBe(data.records.length % 2 === 1);
    expect(s).toContain('Tied values keep separate positions');
});
