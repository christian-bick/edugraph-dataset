import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {SurveyOutputGenerator} from '../../../../generators/statistics/survey-output/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {type SurveyOutputProblem, surveyOutputCounts, surveyOutputTopics} from '../../../../types/survey-output.ts';
import {SurveyLinkedTableChartCore} from './view.tsx';

function render(data: SurveyOutputProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<SurveyLinkedTableChartCore payload={{viewId: 'survey-linked-table-chart',
        problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('starts with the real input sheet and shows the linked counts and formulas in the solution', () => {
    setSeed(12);
    const {data} = new SurveyOutputGenerator().generate({});
    const question = render(data, false);
    expect(question).toContain('Write the range of cells');
    expect(question).not.toContain('<input');
    expect(question).not.toContain('<select');
    expect(question.match(/data-record=/g)).toHaveLength(data.records.length);
    expect(question).not.toContain('data-role="survey-bar-chart"');
    expect(question).not.toContain('COUNTIF');
    const answer = render(data, true);
    expect(answer).toContain('C2:C' + (data.records.length + 1));
    expect(answer).toContain('COUNTIF($C$2:$C$' + (data.records.length + 1) + ',D2)');
    expect(answer).toContain('Chart linked to D2:E4');
    const counts = surveyOutputCounts(data.records);
    surveyOutputTopics[data.topic].categories.forEach((category, index) => {
        expect(answer).toContain('data-category="' + category + '" data-count="' + counts[index] + '"');
    });
});

it('rejects fabricated source records', () => {
    const {data} = new SurveyOutputGenerator().generate({});
    expect(() => render({...data, records: []}, false)).toThrow('individual survey records');
});
