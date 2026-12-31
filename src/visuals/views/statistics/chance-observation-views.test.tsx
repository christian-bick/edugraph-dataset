import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {cubeEvents, estimateObserved, estimateSimulated} from '../../../generators/statistics/chance-frequency-domain.ts';
import type {ChanceFrequencyEstimateProblem} from '../../../types/problems.ts';
import {ObservedChanceComparisonCore} from './observed-chance-comparison/view.tsx';
import {ObservedChanceEstimateCore} from './observed-chance-estimate/view.tsx';

const rolls = [0, 0, 1, 2, 2, 3, 4, 5];
const recorded = [...rolls, ...rolls, ...rolls];
const observed = estimateObserved(cubeEvents[0], recorded);
const simulated = estimateSimulated(cubeEvents[0], recorded);

function renderEstimate(data: ChanceFrequencyEstimateProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<ObservedChanceEstimateCore config={{}} payload={{
        viewId: 'observed-chance-estimate', problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

function renderComparison(data: ChanceFrequencyEstimateProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<ObservedChanceComparisonCore config={{}} payload={{
        viewId: 'observed-chance-comparison', problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('estimates from one record of number-cube rolls', () => {
    it('reuses the event frequency to predict occurrences in another equally sized batch', () => {
        const question = renderEstimate(observed, false);
        expect(question).toContain('Roll a 3 or 6');
        expect(question).toContain('in the next 24 rolls');
        expect(question).not.toContain('about 9 occurrences');

        const solution = renderEstimate(observed, true);
        expect(solution).toContain('9 times in 24 rolls');
        expect(solution).toContain('about 9 occurrences in another 24 rolls');
    });

    it('groups ties and compares every face on the same recorded total', () => {
        const question = renderComparison(observed, false);
        expect(question).toContain('group any ties');
        expect(question).not.toContain('Faces 2, 4, 5, 6');

        const solution = renderComparison(observed, true);
        expect(solution).toContain('Faces 2, 4, 5, 6');
        expect(solution).toContain('Faces 1, 3');
        expect(solution.indexOf('Faces 2, 4, 5, 6')).toBeLessThan(solution.indexOf('Faces 1, 3'));
        expect(solution).toContain('3 out of 24 (tied)');
        expect(solution).toContain('6 out of 24 (tied)');
    });

    it('can render simulated data with its true source and rejects inconsistent logs', () => {
        for (const render of [renderEstimate, renderComparison]) {
            for (const isSolutionView of [false, true]) {
                expect(render(observed, isSolutionView)).toContain('Recorded rolls (24 total)');
                const simulation = render(simulated, isSolutionView);
                expect(simulation).toContain('Simulated rolls (24 total)');
                expect(simulation).not.toContain('Recorded rolls (24 total)');
            }
        }
        expect(() => renderEstimate({...observed, log: {...observed.log, counts: [24]}}, true))
            .toThrow('Expected a checked number-cube record');
        expect(() => renderComparison({...observed, log: {...observed.log, counts: [24]}}, true))
            .toThrow('Expected one checked number-cube record');
    });

    it('can show one tie across all faces and can rank faces with zero observed counts', () => {
        const allEqual = estimateObserved(cubeEvents[0], Array.from({length: 24}, (_, index) => index % 6));
        expect(renderComparison(allEqual, true)).toContain('Faces 1, 2, 3, 4, 5, 6');
        expect(renderComparison(allEqual, true)).toContain('4 out of 24 (tied)');

        const zeros = estimateObserved(cubeEvents[0], Array.from({length: 24}, (_, index) => index % 2));
        const comparison = renderComparison(zeros, true);
        expect(comparison).toContain('Faces 3, 4, 5, 6');
        expect(comparison).toContain('0 out of 24 (tied)');
        expect(comparison).toContain('Faces 1, 2');
        expect(comparison).toContain('12 out of 24 (tied)');
    });
});
