import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {MultistepPercentProblem} from '../../../../types/problems.ts';
import {MultistepPercentProblemCore} from './view.tsx';

const viewId = 'multistep-percent-problem';
const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const markdown = {
    kind: 'linked-percent-adjustments',
    context: 'markdown-tax',
    first: {rate: {base: q(100), factor: q(1, 5), percent: q(20), amount: q(20)}, operation: 'decrease', result: q(80)},
    second: {rate: {base: q(80), factor: q(1, 20), percent: q(5), amount: q(4)}, operation: 'increase', result: q(84)}
} as const satisfies MultistepPercentProblem;
const interest = {
    kind: 'simple-interest', annual: {base: q(200), factor: q(1, 20), percent: q(5), amount: q(10)},
    years: 3, totalInterest: q(30), finalBalance: q(230)
} as const satisfies MultistepPercentProblem;
const change = {
    kind: 'percent-change', unit: 'dollars', comparison: 'below', observed: q(80),
    rate: {base: q(100), factor: q(1, 5), percent: q(20), amount: q(20)}
} as const satisfies MultistepPercentProblem;
const error = {
    kind: 'percent-error', unit: 'meters', comparison: 'above', observed: q(41, 10),
    rate: {base: q(4), factor: q(1, 40), percent: q(5, 2), amount: q(1, 10)}
} as const satisfies MultistepPercentProblem;

function renderPercent(data: MultistepPercentProblem, isSolutionView: boolean) {
    const payload: ViewRenderPayload<typeof viewId> = {
        viewId,
        problem: {type: 'arithmetic', data, labels: []},
        seed: 1,
        targetLabels: [],
        isSolutionView
    };
    return renderToStaticMarkup(<MultistepPercentProblemCore payload={payload} />);
}

describe('multistep percent story', () => {
    it('applies the tax to the marked-down price instead of the original price', () => {
        const question = renderPercent(markdown, false);
        const solution = renderPercent(markdown, true);
        expect(question).toContain('100 dollars before a 20% markdown');
        expect(question).toContain('5% sales tax on the marked-down price');
        expect(question).not.toContain('84 dollars');
        expect(solution).toContain('100 − 20 = 80 dollars');
        expect(solution).toContain('(1/20) × 80 = 4 dollars');
        expect(solution).toContain('Final price = 84 dollars');
    });

    it('uses the original principal for each year of simple interest', () => {
        const question = renderPercent(interest, false);
        const solution = renderPercent(interest, true);
        expect(question).toContain('200 dollars and earns 5% simple interest per year');
        expect(question).not.toContain('230 dollars');
        expect(solution).toContain('(1/20) × 200 = 10 dollars');
        expect(solution).toContain('3 × 10 = 30 dollars');
        expect(solution).toContain('Final balance = 200 + 30 = 230 dollars');
    });

    it('uses the original price as the reference and gives the direction', () => {
        const question = renderPercent(change, false);
        const solution = renderPercent(change, true);
        expect(question).toContain('calculating 100 − 80');
        expect(question).toContain('Scale it and the change by the same factor');
        expect(question).not.toContain('percent decrease is 20%');
        expect(solution).toContain('Amount of change = 100 − 80 = 20 dollars');
        expect(solution).toContain('The original value, 100 dollars, is the reference amount');
        expect(solution).toContain('20 ÷ 100 = 1/5 = 20 ÷ 100');
        expect(solution).toContain('percent decrease is 20%');
    });

    it.each([
        [error, '|4.10 − 4|'],
        [{...error, observed: q(39, 10), comparison: 'below'} as const, '|4 − 3.90|']
    ] as const)('shows exact absolute error and the accepted denominator', (data, difference) => {
        const question = renderPercent(data, false);
        const solution = renderPercent(data, true);
        expect(question).toContain('accepted length is 4 meters');
        expect(question).toContain(`absolute difference ${difference}`);
        expect(question).toContain('Scale it and the difference by the same factor');
        expect(question).not.toContain('2.50%');
        expect(solution).toContain(difference);
        expect(solution).toContain('0.10 ÷ 4 = 1/40');
        expect(solution).toContain('percent error is 2.50%');
    });

    it('rejects compensated rates that disagree with the stated percent', () => {
        expect(() => renderPercent({...change, rate: {...change.rate, percent: q(10)}}, true))
            .toThrow('exact and consistent calculation witnesses');
    });
});
