import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {binaryFrames} from '../../../../generators/arithmetic/rational-calculation-domain.ts';
import {buildAdditionWithZeroReference} from '../../../../generators/arithmetic/rational-problem-calculations/review-domain.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {RationalBinaryCalculationProblem} from '../../../../types/problems.ts';
import {RationalResultReviewCore} from './view.tsx';

const viewId = 'rational-result-review';
const show = (data: RationalBinaryCalculationProblem, isSolutionView: boolean, context: boolean) => {
    const payload: ViewRenderPayload<typeof viewId> = {
        problem: {type: 'arithmetic', data, labels: []}, viewId, targetLabels: [], seed: 1, isSolutionView
    };
    return renderToStaticMarkup(<RationalResultReviewCore payload={payload} config={{context}} />);
};

it('preserves the proposed value and original expression while withholding the question verdict', () => {
    const data = buildAdditionWithZeroReference(binaryFrames.addition[0], 'elevation', 'opposite-sign');
    const question = show(data, false, false);
    const solution = show(data, true, false);
    for (const html of [question, solution]) {
        expect(html).toContain('data-role="review-expression"');
        expect(html).toContain('>1.25</strong>');
        expect(html).toContain('Use 0 as the reference.');
    }
    expect(question).not.toContain('data-role="review-solution"');
    expect(question).not.toContain('−1.25');
    expect(solution).toContain('>−1.25</strong>');
    expect(solution).toContain('larger. 2 − 0.75 = 1.25.');
    expect(solution).toContain('>incorrect</strong>');
    expect(solution).toContain('below 0');
});

it('judges a positive cooler result against the named Celsius limit', () => {
    const data = buildAdditionWithZeroReference(binaryFrames.addition[1], 'temperature', 'matches');
    const question = show(data, false, true);
    const solution = show(data, true, true);
    for (const html of [question, solution]) {
        expect(html).toContain('temperature rises by 1.25 °C');
        expect(html).toContain('cold-storage limit requires a final value at or below 0 °C');
        expect(html).toContain('>0.5 °C</strong>');
    }
    expect(question).not.toContain('>correct</strong>');
    expect(solution).toContain('>correct</strong>');
    expect(solution).toContain('above the freezing point (0 °C)');
    expect(solution).toContain('exceeds the cold-storage limit');
});

it('judges a negative marker elevation against the named placement limit', () => {
    const data = buildAdditionWithZeroReference(binaryFrames.addition[2], 'elevation', 'unchanged-quantity');
    const solution = show(data, true, true);
    expect(solution).toContain('raised by 3/5 m');
    expect(solution).toContain('>−0.4 m</strong>');
    expect(solution).toContain('below sea level (0 m)');
    expect(solution).toContain('meets the placement limit');
});
