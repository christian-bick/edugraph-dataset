import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {contextualEstimateEvidence} from '../../../types/problem-guards/contextual-rounding.ts';
import type {ContextualRoundingEstimateProblem, ContextualRoundingProblem} from '../../../types/problems.ts';
import {OperationsContextualEstimateCore} from './operations-contextual-estimate/view.tsx';
import {OperationsRoundingChoiceCore} from './operations-rounding-choice/view.tsx';

const rounding = (data: ContextualRoundingProblem, isSolutionView: boolean): string => renderToStaticMarkup(
    <OperationsRoundingChoiceCore config={{}} payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'operations-rounding-choice',
        targetLabels: [], seed: 1, isSolutionView
    }} />
);

const estimate = (data: ContextualRoundingEstimateProblem, isSolutionView: boolean): string => renderToStaticMarkup(
    <OperationsContextualEstimateCore config={{}} payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'operations-contextual-estimate',
        targetLabels: [], seed: 1, isSolutionView
    }} />
);

const scalar = (quantity: number, tolerance: number, unitsPerWhole: ContextualRoundingProblem['unitsPerWhole'] = 1): ContextualRoundingProblem => ({
    kind: 'contextual-rounding', quantity, tolerance, unitsPerWhole, places: [10, 100]
});

const binary = (
    operation: ContextualRoundingEstimateProblem['operation'], operands: readonly [number, number],
    tolerance: number, threshold: number
): ContextualRoundingEstimateProblem => {
    const premise = {kind: 'contextual-rounding-estimate', operation, operands, tolerance, threshold, places: [10, 100]} as const;
    return {...premise, evidence: contextualEstimateEvidence(premise)!};
};

function option(html: string, role: 'chosen-place' | 'other-place'): string {
    return html.match(new RegExp(`data-role="${role}">(.*?)</tr>`))?.[1] ?? '';
}

describe('choosing a rounding place within an error limit', () => {
    it('shows both options and only reveals the ten as coarsest in solution', () => {
        const data = scalar(237, 4);
        const question = rounding(data, false);
        expect(question).toContain('Round 237.');
        expect(question).toContain('at most 4.');
        expect(question).toContain('Nearest 10');
        expect(question).toContain('Nearest 100');
        expect(question).not.toContain('data-role="rounding-options"');
        expect(question).not.toContain('data-role="rounded-answer"');

        const solution = rounding(data, true);
        expect(option(solution, 'chosen-place')).toMatch(/Nearest 10<\/th>.*>240<\/td>.*>3<\/td>.*>Yes<\/td>/);
        expect(option(solution, 'other-place')).toMatch(/Nearest 100<\/th>.*>200<\/td>.*>37<\/td>.*>No<\/td>/);
        expect(solution).toContain('Report 240.');
    });

    it('chooses the hundred when both places satisfy the limit', () => {
        const solution = rounding(scalar(208, 8), true);
        expect(option(solution, 'other-place')).toMatch(/Nearest 10<\/th>.*>210<\/td>.*>2<\/td>.*>Yes<\/td>/);
        expect(option(solution, 'chosen-place')).toMatch(/Nearest 100<\/th>.*>200<\/td>.*>8<\/td>.*>Yes<\/td>/);
        expect(solution).toContain('Report 200.');
    });

    it('projects exact fixed-point quantity, places, error and solution', () => {
        const data = scalar(237, 4, 100);
        const question = rounding(data, false);
        expect(question).toContain('Round 2.37.');
        expect(question).toContain('at most 0.04.');
        expect(question).toContain('Nearest 0.1');
        expect(question).toContain('Nearest 1');
        const solution = rounding(data, true);
        expect(option(solution, 'chosen-place')).toMatch(/Nearest 0\.1<\/th>.*>2\.40<\/td>.*>0\.03<\/td>/);
        expect(option(solution, 'other-place')).toMatch(/Nearest 1<\/th>.*>2\.00<\/td>.*>0\.37<\/td>/);
    });

    it('rejects a limit that neither rounding place can meet', () => {
        expect(() => rounding(scalar(237, 1), false)).toThrow('achievable error limit');
    });
});

describe('estimating from two rounded inputs for a practical decision', () => {
    it.each([
        ['addition', [237, 171], 3, 405, '237 + 171', '240 + 170 = 410', 'boxes', true],
        ['subtraction', [237, 171], 3, 65, '237 − 171', '240 − 170 = 70', 'boxes left', true],
        ['multiplication', [237, 171], 3, 41000, '237 × 171', '240 × 170 = 40800', 'items in all', false],
        ['division', [417, 139], 3, 3, '417 ÷ 139', '420 ÷ 140 = 3', 'items per box', true]
    ] as const)('shows the chosen rounded calculation and threshold decision for %s only in solution',
        (operation, operands, tolerance, threshold, expression, calculation, units, meets) => {
            const data = binary(operation, operands, tolerance, threshold);
            const question = estimate(data, false);
            expect(question).toContain(expression);
            expect(question).toContain(`at least ${threshold} ${units}`);
            expect(question).toContain(`Each input may change by at most ${tolerance}`);
            expect(question).toContain('Nearest 10');
            expect(question).toContain('Nearest 100');
            expect(question).not.toContain('data-role="rounding-options"');
            expect(question).not.toContain(calculation);
            expect(question).not.toContain('data-role="estimate-decision"');

            const solution = estimate(data, true);
            expect(option(solution, 'chosen-place')).toContain('Nearest 10');
            expect(option(solution, 'other-place')).toContain('Nearest 100');
            expect(solution).toContain(calculation);
            expect(solution).toContain(meets ? 'The estimate reaches the goal.' : 'The estimate falls short of the goal.');
        });

    it('shows both input errors at both places, evaluating only the coarsest acceptable estimate', () => {
        const solution = estimate(binary('addition', [407, 208], 8, 590), true);
        expect(option(solution, 'other-place')).toMatch(/Nearest 10<\/th>.*410 \(error 3\).*210 \(error 2\).*Yes/);
        expect(option(solution, 'chosen-place')).toMatch(/Nearest 100<\/th>.*400 \(error 7\).*200 \(error 8\).*Yes/);
        expect(solution).toContain('400 + 200 = 600');
        expect(solution).not.toContain('410 + 210');
    });

    it('rejects a threshold that the allowed estimate would misjudge', () => {
        expect(() => estimate(binary('addition', [237, 171], 3, 409), true)).toThrow('reliable threshold decision');
    });
});
