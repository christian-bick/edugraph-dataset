import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {SurveyOutputProblem} from '../../../../types/survey-output.ts';
import {SurveyOutputInterpretationCore} from './view.tsx';

const source = {kind: 'survey-output', topic: 'travel-mode', records: [
    {id: 1, group: 0, category: 0}, {id: 2, group: 1, category: 1}, {id: 3, group: 0, category: 0},
    {id: 4, group: 0, category: 1}, {id: 5, group: 1, category: 0}, {id: 6, group: 0, category: 2},
    {id: 7, group: 1, category: 2}, {id: 8, group: 1, category: 1}, {id: 9, group: 1, category: 0},
    {id: 10, group: 0, category: 0}
], comparison: {group: 0, category: 0, minimumShare: [1, 2]}} as const;
function render(data: SurveyOutputProblem, output: 'sheet' | 'chart', isSolutionView: boolean): string {
    return renderToStaticMarkup(<SurveyOutputInterpretationCore config={{output}} payload={{viewId: 'survey-output-interpretation',
        problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each(['sheet', 'chart'] as const)('reads identical group frequencies from the %s presentation', output => {
    const question = render(source, output, false);
    expect(question).not.toContain('data-role="survey-decision"');
    expect(question).toContain(output === 'sheet' ? 'data-role="survey-count-output"' : 'data-role="survey-bar-chart"');
    expect(question).toContain('Year 7');
    expect(question).not.toContain('Year 8');
    if (output === 'chart') {
        expect(question).toContain('Chart settings');
        expect(question).toContain('Chart type');
        expect(question).toContain('Count per category');
    }
    const answer = render(source, output, true);
    expect(answer).toContain('The output supports the claim.');
    expect(answer).toContain('3 + 1 + 1 = 5 responses');
    expect(answer).toContain('The share is 3/5');
    expect(answer).toContain(output === 'sheet' ? 'Rows 2, 4, 11' : '“Walk” bar');
});

it('refutes a larger threshold and validates the survey contract', () => {
    expect(render({...source, comparison: {...source.comparison, minimumShare: [2, 3]}}, 'chart', true)).toContain('refutes the claim');
    expect(() => render({...source, records: []}, 'sheet', false)).toThrow('filtered survey records');
});
