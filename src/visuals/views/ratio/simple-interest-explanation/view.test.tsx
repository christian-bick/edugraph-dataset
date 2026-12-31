import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {MultistepPercentProblem} from '../../../../types/problems.ts';
import {SimpleInterestExplanationCore} from './view.tsx';

const data: MultistepPercentProblem = {
    kind: 'simple-interest',
    annual: {
        base: {numerator: 45, denominator: 1}, percent: {numerator: 5, denominator: 1},
        factor: {numerator: 1, denominator: 20}, amount: {numerator: 9, denominator: 4}
    },
    years: 3, totalInterest: {numerator: 27, denominator: 4}, finalBalance: {numerator: 207, denominator: 4}
};

const render = (isSolutionView: boolean) => renderToStaticMarkup(<SimpleInterestExplanationCore payload={{
    problem: {type: 'arithmetic', data, labels: []}, viewId: 'simple-interest-explanation', targetLabels: [], seed: 1, isSolutionView
}} />);

it('keeps the fixed principal, rate and term in question mode and explains the exact earned interest in the solution', () => {
    const question = render(false);
    expect(question).toContain('45 dollars and earns 5% simple interest each year for 3 years');
    expect(question).not.toContain('2.25');
    expect(question).not.toContain('total-interest');
    const solution = render(true);
    expect(solution).toContain('the original 45 dollars at the same rate');
    expect(solution).toContain('3 × 2.25 dollars = 6.75 dollars in total interest.');
});
