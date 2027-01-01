import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {type SurveyPlanningTopic, surveyResponseOptions} from '../../../../types/survey-planning.ts';
import {StudyProtocolCore} from './view.tsx';

const topics = Object.keys(surveyResponseOptions) as SurveyPlanningTopic[];

it.each(topics)('reuses the established survey case while composing a complete %s protocol', topic => {
    const options = surveyResponseOptions[topic];
    const data = {kind: 'survey-planning', topic, studentsPerClass: 24, samplePerClass: 4,
        responseOptions: [...options, 'None of these']} as const;
    const render = (solved: boolean) => renderToStaticMarkup(<StudyProtocolCore payload={{
        viewId: 'study-protocol', problem: {type: 'statistics', data, labels: []}, seed: 1, targetLabels: [], isSolutionView: solved
    }} />);
    const q = render(false), s = render(true);
    expect(q.match(/<dd class=/g)).toHaveLength(4);
    expect(q).not.toContain('<textarea');
    expect(q).not.toContain('study-protocol-sampling');
    for (const role of ['population', 'sampling', 'instrument', 'recording']) expect(s).toContain(`study-protocol-${role}`);
    expect(s).toContain('Randomly draw 4 different students');
    expect(s).toContain('without replacement');
    expect(s).toContain('M Missing answer');
    expect(s).toContain('None of these');
    for (const option of options) expect(s).toContain(option);
});
