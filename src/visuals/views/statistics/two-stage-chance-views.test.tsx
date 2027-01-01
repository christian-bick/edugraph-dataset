import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {TwoStageExperimentProblem} from '../../../types/two-stage-experiments.ts';
import {ConditionFilterPreviewCore} from './condition-filter-preview/view.tsx';
import {JointEventToolCore} from './joint-event-tool/view.tsx';
import {JointEventVisualCore} from './joint-event-visual/view.tsx';
import {RecognizeConditionalEventCore} from './recognize-conditional-event/view.tsx';

const basis = {kind: 'two-stage-experiments', context: 'inspections', counts: [[10, 2], [6, 9], [3, 12]]} as const;
const joint = {...basis, query: {kind: 'joint', paths: [[0, 0], [2, 1]]}} as const;
const conditional = {...basis, query: {kind: 'conditioning', path: [1, 1], given: 0}} as const;
const input = (data: TwoStageExperimentProblem, isSolutionView: boolean) => ({
    problem: {type: 'statistics' as const, data, labels: []}, targetLabels: [], seed: 1, isSolutionView
});

it.each(['tree', 'table'] as const)('calculates the same exact disjoint event from the %s projection', representation => {
    const config = {representation};
    const question = renderToStaticMarkup(<JointEventVisualCore config={config}
        payload={{viewId: 'joint-event-visual', ...input(joint, false)}} />);
    expect(question).not.toContain('data-role="joint-result"');
    expect(question).toContain('data-role="two-stage-' + representation + '"');
    const solution = renderToStaticMarkup(<JointEventVisualCore config={config}
        payload={{viewId: 'joint-event-visual', ...input(joint, true)}} />);
    expect(solution.match(/data-selected="true"/g)).toHaveLength(2);
    expect(solution).toContain('11/21');
    expect(solution).toContain(representation === 'tree' ? '12/42 × 10/12' : '10 + 12 = 22');
    const digitalQuestion = renderToStaticMarkup(<JointEventToolCore config={config}
        payload={{viewId: 'joint-event-tool', ...input(joint, false)}} />);
    expect(digitalQuestion).toContain('data-role="joint-preview-tool"');
    expect(digitalQuestion).toContain('Two-stage statistics tool');
    expect(digitalQuestion).toContain(representation === 'tree'
        ? 'Conditional branch probabilities or Joint probabilities at the leaves'
        : 'Joint counts or Relative frequencies within rows');
    expect(digitalQuestion).toContain('data-role="two-stage-' + representation + '"');
    expect(digitalQuestion).not.toContain('data-selected="true"');
    expect(digitalQuestion).not.toContain('data-role="joint-result"');
    const digitalSolution = renderToStaticMarkup(<JointEventToolCore config={config}
        payload={{viewId: 'joint-event-tool', ...input(joint, true)}} />);
    expect(digitalSolution).toContain('data-role="joint-preview-tool"');
    expect(digitalSolution).toContain(representation === 'tree' ? 'Conditional branch probabilities</dd>' : 'Joint counts</dd>');
    expect(digitalSolution.match(/data-selected="true"/g)).toHaveLength(2);
    expect(digitalSolution).toContain('11/21');
});

it.each(['tree', 'table'] as const)('distinguishes the restricted denominator, reversal and joint share in the %s', representation => {
    const config = {representation};
    const question = renderToStaticMarkup(<RecognizeConditionalEventCore config={config}
        payload={{viewId: 'recognize-conditional-event', ...input(conditional, false)}} />);
    expect(question).toContain('Among items from “Workshop B,”');
    expect(question).not.toContain('data-role="conditional-choice"');
    expect(question.match(/data-kept="true"/g)).toHaveLength(6);
    const result = renderToStaticMarkup(<RecognizeConditionalEventCore config={config}
        payload={{viewId: 'recognize-conditional-event', ...input(conditional, true)}} />);
    expect(result).toContain('P(Needs recheck | Workshop B) matches');
    expect(result).toContain('9 out of 15');
    expect(result).toContain('9/23');
    expect(result).toContain('9/42');
    expect(result.match(/data-kept="true"/g)).toHaveLength(2);
    const digitalQuestion = renderToStaticMarkup(<ConditionFilterPreviewCore config={config}
        payload={{viewId: 'condition-filter-preview', ...input(conditional, false)}} />);
    expect(digitalQuestion).toContain('Filter variable</dt>');
    expect(digitalQuestion).not.toContain('Workshop B</dd>');
    expect(digitalQuestion.match(/data-kept="true"/g)).toHaveLength(6);
    const digitalSolution = renderToStaticMarkup(<ConditionFilterPreviewCore config={config}
        payload={{viewId: 'condition-filter-preview', ...input(conditional, true)}} />);
    expect(digitalSolution).toContain('Workshop B</dd>');
    expect(digitalSolution.match(/data-kept="true"/g)).toHaveLength(2);
    expect(digitalSolution).toContain('9 out of 15');
});

it('can restrict the second-stage outcome across all first-stage branches', () => {
    const reversedGroup = {...conditional, query: {...conditional.query, given: 1}} as const;
    const result = renderToStaticMarkup(<RecognizeConditionalEventCore config={{representation: 'tree'}}
        payload={{viewId: 'recognize-conditional-event', ...input(reversedGroup, true)}} />);
    expect(result).toContain('P(Workshop B | Needs recheck) matches');
    expect(result).toContain('9 out of 23');
    expect(result.match(/data-kept="true"/g)).toHaveLength(3);
});
