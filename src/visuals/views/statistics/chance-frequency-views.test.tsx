import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {event, spinner} from '../../../generators/statistics/chance-process/domain.ts';
import {cubeEvents, estimateObserved, estimateSimulated, frequencyLog} from '../../../generators/statistics/chance-process/frequency-domain.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ChanceProcessProblem} from '../../../types/problems.ts';
import {FrequencyProbabilityEstimateCore} from './frequency-probability-estimate/view.tsx';
import {ProbabilityFrequencyPredictionCore} from './probability-frequency-prediction/view.tsx';

const outcomes = [
    2, 0, 1, 3, 4, 0, 1, 0,
    5, 5, 0, 4, 3, 2, 4, 3,
    2, 1, 4, 0, 2, 5, 5, 1
];
const digits = [6, 8, ...outcomes.slice(0, 8), 9, ...outcomes.slice(8, 16), 7, ...outcomes.slice(16)];
const observed = estimateObserved(cubeEvents[0], outcomes);
const simulated = estimateSimulated(cubeEvents[0], digits);

function payload<View extends 'frequency-probability-estimate' | 'probability-frequency-prediction'>(viewId: View,
    data: ChanceProcessProblem, isSolutionView: boolean): ViewRenderPayload<View> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'statistics', data, labels: []}};
}

function renderEstimate(data: typeof observed | typeof simulated, evidence: 'observed' | 'simulated', solved = false): string {
    return renderToStaticMarkup(<FrequencyProbabilityEstimateCore config={{evidence}} payload={payload('frequency-probability-estimate', data, solved)} />);
}

it('shows ordered observed rolls without assigned probabilities and computes each cumulative relative frequency', () => {
    const question = renderEstimate(observed, 'observed');
    const solution = renderEstimate(observed, 'observed', true);
    expect(question).toContain('Roll a 3 or 6');
    expect([...question.matchAll(/data-face="(\d)"/g)].map(match => Number(match[1]))).toEqual(outcomes.map(outcome => outcome + 1));
    expect(question).not.toContain('digit-rule');
    expect(question).not.toContain('assigned-probability');
    expect(question).not.toContain('data-hit');
    expect(question).not.toContain('frequency-estimates');
    expect(solution.match(/data-hit="true"/g)).toHaveLength(8);
    expect(solution).toContain('1 ÷ 8 = 1/8');
    expect(solution).toContain('4 ÷ 16 = 1/4');
    expect(solution).toContain('8 ÷ 24 = 1/3');
    expect(solution).toContain('Estimated probability from all the rolls is 1/3.');
});

it('keeps simulated digit order and reveals decoded faces and excluded digits only in the solution', () => {
    const question = renderEstimate(simulated, 'simulated');
    const solution = renderEstimate(simulated, 'simulated', true);
    expect([...question.matchAll(/data-digit="(\d)"/g)].map(match => Number(match[1]))).toEqual(digits);
    expect(question).toContain('0 → 1');
    expect(question).toContain('6, 7, 8, 9 → skip');
    expect(question).not.toContain('decoded-digit');
    expect(question).not.toContain('frequency-estimates');
    expect(solution.match(/data-role="decoded-digit"/g)).toHaveLength(digits.length);
    expect(solution.match(/aria-label="Skipped digit"/g)).toHaveLength(4);
    expect(solution.match(/data-hit="true"/g)).toHaveLength(8);
    expect(solution).toContain('8 ÷ 24 = 1/3');
    expect(solution).not.toContain('8 ÷ 28');
});

it('rejects source/configuration mismatches and invalid cumulative evidence', () => {
    expect(() => renderEstimate(observed, 'simulated')).toThrow('configured trial source');
    expect(() => renderEstimate(simulated, 'observed')).toThrow('configured trial source');
    expect(() => renderEstimate({...observed, log: {...observed.log, counts: [24, 0, 0, 0, 0, 0]}}, 'observed')).toThrow('checked cumulative frequencies');
});

it('predicts a future count from the assigned spinner probability without showing independent records', () => {
    const weights = [2, 3, 5, 10] as const;
    const experiment = spinner(weights, 0);
    const assignment = event(experiment, weights, 'event', [0]);
    const replacement = spinner([10, 3, 5, 2], 0);
    const repeat = (size: number, outcome: number) => Array<number>(size).fill(outcome);
    const calibration = frequencyLog(4, assignment, [...repeat(6, 0), ...repeat(24, 3)]);
    const model = {
        kind: 'chance-process' as const,
        profile: 'model-and-frequencies' as const,
        experiment,
        assignment,
        calibration,
        estimatedOutcomeProbabilities: [{numerator: 1, denominator: 5}, {numerator: 0, denominator: 1}, {numerator: 0, denominator: 1}, {numerator: 4, denominator: 5}],
        validation: frequencyLog(4, assignment, [...repeat(18, 0), ...repeat(27, 3)]),
        validationExperiment: replacement,
        validationCondition: 'shifted-weights' as const,
        discrepancy: {validation: frequencyLog(4, assignment, [...repeat(24, 0), ...repeat(21, 3)]), experiment: replacement},
        prediction: {trialCount: 240, expectedHits: {numerator: 24, denominator: 1}}
    };
    const question = renderToStaticMarkup(<ProbabilityFrequencyPredictionCore payload={payload('probability-frequency-prediction', model, false)} />);
    const solution = renderToStaticMarkup(<ProbabilityFrequencyPredictionCore payload={payload('probability-frequency-prediction', model, true)} />);
    expect(question).toContain(model.assignment.label);
    expect(question).toContain('1/10');
    expect(question).toContain('240 times');
    expect(question).not.toContain('expected-hit-calculation');
    expect(question).not.toContain('24 hits');
    expect(solution).toContain('240 × 1/10 = 24');
    expect(solution).toContain('actual count can be higher or lower');
    expect(solution).not.toContain('18/45');
    expect(solution).not.toContain('24/45');
});
