import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {modelAndFrequencies} from '../../../generators/statistics/chance-process/frequency-domain.ts';
import {constructUniformModel, uniformEventProbability} from '../../../generators/statistics/chance-process/uniform-domain.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ChanceProcessProblem} from '../../../types/problems.ts';
import {EmpiricalModelConstructionCore} from './empirical-model-construction/view.tsx';
import {ProbabilityModelAgreementCore} from './probability-model-agreement/view.tsx';
import {ProbabilityModelDiscrepancyCore} from './probability-model-discrepancy/view.tsx';
import {UniformEventProbabilityCore} from './uniform-event-probability/view.tsx';
import {UniformModelConstructionCore} from './uniform-model-construction/view.tsx';

type ModelView = 'uniform-model-construction' | 'uniform-event-probability' | 'empirical-model-construction' |
    'probability-model-agreement' | 'probability-model-discrepancy';

function payload<View extends ModelView>(viewId: View, data: ChanceProcessProblem, isSolutionView: boolean): ViewRenderPayload<View> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'statistics', data, labels: []}};
}

const outcomes = (...counts: readonly number[]) => counts.flatMap((count, outcome) => Array<number>(count).fill(outcome));
const modelFixture = (shifted: boolean) => modelAndFrequencies([2, 3, 5, 10], 0, shifted, outcomes(6, 9, 10, 5),
    shifted ? outcomes(19, 7, 12, 7) : outcomes(4, 6, 10, 20), 240, outcomes(24, 6, 10, 5));

it('shows the full equal spinner and reserves all assigned masses and the sum check for the solution', () => {
    const model = constructUniformModel(5, 0);
    const question = renderToStaticMarkup(<UniformModelConstructionCore payload={payload('uniform-model-construction', model, false)} />);
    const solution = renderToStaticMarkup(<UniformModelConstructionCore payload={payload('uniform-model-construction', model, true)} />);
    expect(question).toContain('equal-sector-spinner');
    expect([...question.matchAll(/data-sector="([^"]+)"/g)].map(match => match[1])).toEqual(['Blue', 'Red', 'Green', 'Yellow', 'Orange']);
    expect(question).not.toContain('uniform-assignment');
    expect(question).not.toContain('1/5');
    expect(solution).toContain('uniform-assignment');
    expect(solution.match(/>1\/5<\/dd>/g)).toHaveLength(5);
    expect(solution).toContain('5 × 1/5 = 1');
});

it('gives the uniform law and matching rule without marking the favorable outcomes in the question', () => {
    const model = uniformEventProbability(6, {kind: 'even'});
    const question = renderToStaticMarkup(<UniformEventProbabilityCore payload={payload('uniform-event-probability', model, false)} />);
    const solution = renderToStaticMarkup(<UniformEventProbabilityCore payload={payload('uniform-event-probability', model, true)} />);
    expect(question).toContain('record the number');
    expect(question).toContain('Each number has probability 1/6');
    expect(question).toContain('Land on an even number');
    expect(question).not.toContain('data-favorable');
    expect(solution.match(/data-favorable="true"/g)).toHaveLength(3);
    expect(solution).toContain('The favorable numbers are 2, 4, 6.');
    expect(solution).toContain('3/6 = 1/2');
});

it('uses only calibration counts to construct a complete empirical model and answer its event question', () => {
    const model = modelFixture(false);
    const question = renderToStaticMarkup(<EmpiricalModelConstructionCore payload={payload('empirical-model-construction', model, false)} />);
    const solution = renderToStaticMarkup(<EmpiricalModelConstructionCore payload={payload('empirical-model-construction', model, true)} />);
    expect(question).toContain('30 times');
    expect(question).toContain('Observed count');
    expect(question).not.toContain('Probability estimate');
    expect(question).not.toContain('Model probability');
    expect(solution.match(/data-role="empirical-mass"/g)).toHaveLength(4);
    expect(solution).toContain('30/30 = 1');
    expect(solution).toContain('6/30 = 1/5');
    expect(solution).not.toContain('1/10');
});

it.each([
    [false, '4/40', 'supports the model for this event'],
    [true, '19/45', 'reason to question the fit']
] as const)('compares the assigned model to independent records, including a visibly poor fit', (shifted, observed, conclusion) => {
    const model = modelFixture(shifted);
    const question = renderToStaticMarkup(<ProbabilityModelAgreementCore payload={payload('probability-model-agreement', model, false)} />);
    const solution = renderToStaticMarkup(<ProbabilityModelAgreementCore payload={payload('probability-model-agreement', model, true)} />);
    expect(question).toContain('A separate set');
    expect(question).toContain('Model probability');
    expect(question).not.toContain('Observed fraction');
    expect(question).not.toContain('model-agreement-explanation');
    expect(solution).toContain('The model gives <strong>1/10</strong>');
    expect(solution).toContain(`the observed fraction is <strong>${observed}</strong>`);
    expect(solution).toContain(conclusion);
    expect(solution).not.toContain('24/45');
});

it('uses a distinct discrepant record and proposes a testable cause grounded in the replacement spinner conditions', () => {
    const model = modelFixture(false);
    const question = renderToStaticMarkup(<ProbabilityModelDiscrepancyCore payload={payload('probability-model-discrepancy', model, false)} />);
    const solution = renderToStaticMarkup(<ProbabilityModelDiscrepancyCore payload={payload('probability-model-discrepancy', model, true)} />);
    expect(question).toContain('replacement spinner with the same');
    expect(question).not.toContain('larger blue section');
    expect(solution).toContain('the observed fraction is <strong>24/45</strong>');
    expect(solution).not.toContain('4/40');
    expect(solution).toContain('larger blue section');
    expect(solution).toContain('could explain');
});
