import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {TwoStageExperimentProblem} from '../../../../types/two-stage-experiments.ts';
import {ReverseTreeConditioningCore} from './view.tsx';

const data = {kind: 'two-stage-experiments', context: 'inspections', counts: [[10, 2], [6, 9], [3, 12]],
    query: {kind: 'reverse', path: [1, 1]}} as const;
function render(problem: TwoStageExperimentProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<ReverseTreeConditioningCore payload={{viewId: 'reverse-tree-conditioning',
        problem: {type: 'statistics', data: problem, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('shows all starting and conditional branches before solving the reversed question', () => {
    const question = render(data, false);
    expect(question).toContain('data-role="two-stage-tree"');
    expect(question.match(/data-kept="true"/g)).toHaveLength(6);
    expect(question).not.toContain('data-role="reverse-result"');
});

it('uses all paths to the observation to form a positive denominator and interpret the posterior', () => {
    const solution = render(data, true);
    expect(solution.match(/data-role="observation-path"/g)).toHaveLength(3);
    expect(solution.match(/data-kept="true"/g)).toHaveLength(3);
    expect(solution).toContain('2/42 + 9/42 + 12/42');
    expect(solution).toContain('(9/42) ÷ (23/42) = 9/23');
    expect(solution).toContain('39.1% are from');
    expect(() => render({...data, query: {kind: 'conditioning', path: [1, 1], given: 0}}, true)).toThrow('later observation');
});
