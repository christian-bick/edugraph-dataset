import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {CompoundChanceProblem, CompoundSimulationProcedure} from '../../../types/problems.ts';
import {CompoundSimulationDesignCore} from './compound-simulation-design/view.tsx';
import {CompoundSimulationEstimateCore} from './compound-simulation-estimate/view.tsx';

const donorModel = {typeADigits: [0, 1, 2, 3], otherDigits: [4, 5, 6, 7, 8, 9], typeAProbability: {numerator: 2, denominator: 5}} as const;
const fixed = {kind: 'fixed-donors', model: donorModel, trialLength: 3} as const;
const stopped = {kind: 'stopped-donors', model: donorModel, qualifyingPosition: 4} as const;
const deck = (['clubs', 'diamonds', 'hearts', 'spades'] as const).flatMap(suit => Array.from({length: 13}, (_, index) => ({suit, rank: index + 1})));
const card = {kind: 'card', deck, condition: {kind: 'color-and-face', color: 'red'}} as const;

function renderDesign(procedures: readonly [CompoundSimulationProcedure, ...CompoundSimulationProcedure[]], isSolutionView: boolean): string {
    const data: CompoundChanceProblem = {kind: 'compound-chance', profile: 'design', procedures};
    const payload: ViewRenderPayload<'compound-simulation-design'> = {
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'compound-simulation-design', seed: 1, targetLabels: [], isSolutionView
    };
    return renderToStaticMarkup(<CompoundSimulationDesignCore payload={payload} />);
}

const trialFrequency = {hits: 1, completedTrials: 2, estimate: {numerator: 1, denominator: 2}};
const fixedExample = {
    kind: 'compound-chance', profile: 'estimate', procedure: fixed, tape: [4, 5, 6, 1, 5, 6, 8, 9],
    trials: [
        {kind: 'donors', start: 0, end: 3, observations: ['non-A', 'non-A', 'non-A'], hit: true},
        {kind: 'donors', start: 3, end: 6, observations: ['A', 'non-A', 'non-A'], hit: false}
    ], frequency: trialFrequency
} as const satisfies CompoundChanceProblem;
const stoppedExample = {
    kind: 'compound-chance', profile: 'estimate', procedure: stopped, tape: [4, 5, 6, 0, 2, 7, 8],
    trials: [
        {kind: 'donors', start: 0, end: 4, observations: ['non-A', 'non-A', 'non-A', 'A'], hit: true},
        {kind: 'donors', start: 4, end: 5, observations: ['A'], hit: false}
    ], frequency: trialFrequency
} as const satisfies CompoundChanceProblem;
const cardExample = {
    kind: 'compound-chance', profile: 'estimate', procedure: card, tape: [6, 7, 2, 3, 0, 1, 5, 2, 8],
    trials: [
        {kind: 'card', start: 0, end: 4, cardIndex: 23, hit: true},
        {kind: 'card', start: 4, end: 6, cardIndex: 1, hit: false}
    ], frequency: trialFrequency
} as const satisfies CompoundChanceProblem;

function renderEstimate(data: typeof fixedExample | typeof stoppedExample | typeof cardExample, isSolutionView: boolean): string {
    const payload: ViewRenderPayload<'compound-simulation-estimate'> = {
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'compound-simulation-estimate', seed: 1, targetLabels: [], isSolutionView
    };
    return renderToStaticMarkup(<CompoundSimulationEstimateCore payload={payload} />);
}

it.each([
    [[fixed, stopped], 'Choose a trial rule', ['Fixed trial of 3 donors', 'Stop at the first type A']],
    [[fixed], 'exactly 3 donor observations', ['donor 1, donor 2 and donor 3 are all non-A']],
    [[stopped], 'trial must stop at the first type-A donor', ['position 4 or later']],
    [[card], 'Every completed trial must produce one card', ['00–12', 'Skip pairs from 52 through 99']]
] as const)('supplies the design constraints and withholds mapping and scoring in Question Mode', (procedures, clue, solutionEvidence) => {
    const question = renderDesign(procedures, false);
    const solution = renderDesign(procedures, true);
    expect(question).toContain(clue);
    expect(question).not.toMatch(/data-role="(?:card-digit-map|donor-digit-map|completed-simulation-design)"/);
    expect(solution).toContain('data-role="completed-simulation-design"');
    expect(solution).not.toContain('data-role="simulation-relative-frequency"');
    if (procedures.length === 1 && procedures[0].kind !== 'card') {
        expect(solution).toContain('Required trial structure');
        expect(solution).toContain(clue);
    }
    for (const evidence of solutionEvidence) expect(solution).toContain(evidence);
});

it('projects both valid trial rules for a changed donor model and four pre-threshold observations', () => {
    const model = {typeADigits: [2, 5, 8], otherDigits: [0, 1, 3, 4, 6, 7, 9], typeAProbability: {numerator: 3, denominator: 10}} as const;
    const procedures = [{kind: 'fixed-donors', model, trialLength: 4}, {kind: 'stopped-donors', model, qualifyingPosition: 5}] as const;
    const question = renderDesign(procedures, false);
    expect(question).toContain('probability 3/10');
    expect(question).toContain('position 5 or later');
    expect(question).not.toContain('data-role="donor-digit-map"');
    const solution = renderDesign(procedures, true);
    expect(solution.match(/data-role="donor-digit-map"/g)).toHaveLength(2);
    expect(solution).toContain('2 5 8');
    expect(solution).toContain('0 1 3 4 6 7 9');
    expect(solution).toContain('donor 1, donor 2, donor 3 and donor 4 are all non-A');
    expect(solution).toContain('that A occurs at position 5 or later');
});

it.each([
    [fixedExample, 'Fewer than three digits remain.'],
    [stoppedExample, 'There is no type A in these remaining digits.'],
    [cardExample, 'No accepted card code remains.']
] as const)('requires executing the tape before showing complete trial rows and the exact estimate', (data, suffixReason) => {
    const question = renderEstimate(data, false);
    const solution = renderEstimate(data, true);
    expect(question).toContain('data-role="simulation-protocol"');
    expect(question).toContain('data-role="simulation-digit-tape"');
    expect(question).not.toMatch(/completed-simulation-trial|unfinished-simulation-tail|simulation-relative-frequency|card-skipped-code/);
    expect(solution.match(/data-role="completed-simulation-trial"/g)).toHaveLength(2);
    expect(solution).toContain('>Yes</td>');
    expect(solution).toContain('>No</td>');
    expect(solution).toContain(suffixReason);
    expect(solution).toContain('Estimated probability = 1 ÷ 2 = 1/2');
});

it('distinguishes card skips, accepted cards and the incomplete suffix', () => {
    const solution = renderEstimate(cardExample, true);
    expect(solution).toContain('67 skipped');
    expect(solution).toContain('23 accepted');
    expect(solution).toContain('J of diamonds (red, face card)');
    expect(solution).toContain('52 skipped');
    expect(solution).toContain('8 unpaired');
    expect(renderEstimate(stoppedExample, true)).toContain('First A at 4');
});
