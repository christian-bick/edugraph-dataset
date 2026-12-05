import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {CompoundChanceProblem} from '../../../types/problems.ts';
import {CompoundEventIdentificationCore} from './compound-event-identification/view.tsx';
import {cardIdentification, cardProbability, diceIdentification, diceProbability, fixedEnumeration,
    stoppingEnumeration} from './compound-outcome-view-fixtures.ts';
import {CompoundProbabilityExplanationCore} from './compound-probability-explanation/view.tsx';
import {CompoundSampleSpaceCore} from './compound-sample-space/view.tsx';

type ViewId = 'compound-probability-explanation' | 'compound-event-identification' | 'compound-sample-space';

export function outcomePayload<T extends ViewId>(viewId: T, isSolutionView: boolean, data: CompoundChanceProblem, seed = 0): ViewRenderPayload<T> {
    return {viewId, isSolutionView, problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed};
}

describe('compound probability explanation', () => {
    it.each([
        [diceProbability, 36, '1/6'],
        [cardProbability, 52, '3/26']
    ] as const)('shows a complete equiprobable space and shows the fraction only in solution', (data, total, probability) => {
        const view = (isSolutionView: boolean) => renderToStaticMarkup(
            <CompoundProbabilityExplanationCore payload={outcomePayload('compound-probability-explanation', isSolutionView, data)} />
        );
        const question = view(false);
        const solution = view(true);
        expect(question.match(/data-role="compound-outcome"/g)).toHaveLength(total);
        expect(question).not.toContain('data-role="compound-outcome-hit"');
        expect(question).not.toContain('data-role="compound-probability-counts"');
        expect(solution.match(/data-role="compound-outcome-hit"/g)).toHaveLength(6);
        expect(solution.match(/data-role="compound-outcome"/g)).toHaveLength(total - 6);
        expect(solution).toContain(`= ${probability}`);
        expect(solution).toContain('each favorable outcome contributes one equal share');
    });
});

describe('compound event identification', () => {
    it('keeps double sixes in its entire ordered dice sample space', () => {
        const view = (isSolutionView: boolean) => renderToStaticMarkup(
            <CompoundEventIdentificationCore payload={outcomePayload('compound-event-identification', isSolutionView, diceIdentification)} />
        );
        const question = view(false);
        const solution = view(true);
        expect(question).toContain('You roll double sixes.');
        expect(question).toContain('(1, 6)');
        expect(question.match(/data-role="compound-outcome"/g)).toHaveLength(36);
        expect(solution.match(/data-role="compound-outcome-hit"/g)).toHaveLength(1);
        expect(solution).toContain('data-role="compound-outcome-hit">(6, 6)');
        expect(solution).toContain('the red die is 6 and the blue die is 6');
        expect(solution).not.toContain('data-role="compound-probability-counts"');
    });

    it('marks each single-card outcome once even if two conditions apply', () => {
        const solution = renderToStaticMarkup(
            <CompoundEventIdentificationCore payload={outcomePayload('compound-event-identification', true, cardIdentification)} />
        );
        expect(solution.match(/data-role="compound-outcome-hit"/g)).toHaveLength(32);
        expect(solution.match(/data-role="compound-outcome"/g)).toHaveLength(20);
        expect(solution).toContain('A card meeting both conditions is marked once.');
    });
});

describe('represent a compound sample space', () => {
    it.each([
        [0, 'compound-coin-list'],
        [1, 'compound-coin-table'],
        [2, 'compound-coin-tree']
    ] as const)('leaves the organized representation uncompleted in Q for seed %i', (seed, role) => {
        const view = (isSolutionView: boolean, data = stoppingEnumeration) => renderToStaticMarkup(
            <CompoundSampleSpaceCore payload={outcomePayload('compound-sample-space', isSolutionView, data, seed)} />
        );
        const question = view(false);
        const solution = view(true);
        const fixed = view(true, fixedEnumeration);
        expect(question).toContain(`data-role="${role}"`);
        expect(question).not.toContain('data-role="compound-terminal-record"');
        expect(solution).toContain('A first H ends the trial.');
        expect(solution.match(/data-role="compound-terminal-record"/g)).toHaveLength(3);
        expect(solution).toMatch(/data-role="compound-terminal-record">(?:End: )?H<\//);
        expect(solution).toMatch(/data-role="compound-terminal-record">(?:End: )?TH<\//);
        expect(solution).toMatch(/data-role="compound-terminal-record">(?:End: )?TT<\//);
        expect(solution).not.toContain('HH');
        expect(fixed.match(/data-role="compound-terminal-record"/g)).toHaveLength(4);
    });
});
