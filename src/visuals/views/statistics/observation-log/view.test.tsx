import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ObservationRecordProblem} from '../../../../types/problems.ts';
import {ObservationLogCore} from './view.tsx';

const observations = ['Robin', 'Finch', 'Robin', 'Sparrow', 'Finch', 'Blackbird'];
const problem: ObservationRecordProblem = {
    kind: 'observation-record',
    context: 'A class recorded the birds it saw at a feeder.',
    variable: 'Bird',
    observations
};

const render = (isSolutionView: boolean, data = problem) => renderToStaticMarkup(<ObservationLogCore config={{}} payload={{
    problem: {type: 'statistics', data, labels: []}, viewId: 'observation-log', targetLabels: [], seed: 1, isSolutionView
}} />);

const entries = (html: string) => Array.from(html.matchAll(/data-role="recorded-observation"[^>]*>([^<]*)<\/td>/g), match => match[1]);

it('keeps the original sequence visible and leaves a distinct empty table cell per observation', () => {
    const question = render(false);
    expect(question).toContain('Observations in order');
    expect(question).toContain('>Bird</th>');
    expect(entries(question)).toEqual(['', '', '', '', '', '']);
    expect(question.match(/>Robin</g)).toHaveLength(2);
});

it('fills the headed log in sequence, including both repeated values', () => {
    expect(entries(render(true))).toEqual(observations);
});

it('rejects a sequence that cannot substantiate the repeated-record exercise', () => {
    expect(() => render(false, {...problem, observations: ['Robin']})).toThrow('Expected a full ordered sequence');
    expect(() => render(false, {...problem, observations: ['A', 'B', 'C', 'D', 'E', 'F']})).toThrow('Expected a full ordered sequence');
});
