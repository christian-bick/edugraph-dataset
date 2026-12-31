import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {binaryFrames, buildBinary, buildForm, formFrames} from '../../../generators/arithmetic/rational-calculation-domain.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ViewTypeMap} from '../../../types/problems.ts';
import {RationalContextProblemCore} from './rational-context-problem/view.tsx';
import {RationalFormChoiceCore} from './rational-form-choice/view.tsx';
import {RationalMathematicalProblemCore} from './rational-mathematical-problem/view.tsx';

type ViewId = 'rational-mathematical-problem' | 'rational-context-problem' | 'rational-form-choice';

function payload<T extends ViewId>(viewId: T, isSolutionView: boolean, data: ViewTypeMap[T]): ViewRenderPayload<T> {
    return {viewId, isSolutionView, problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1};
}

describe('rational mathematical and story calculations', () => {
    it.each([
        ['fraction-over-integer', 1, '2 hours', '−3/8 °C/h'],
        ['integer-over-fraction', 1, '3/4 of an hour', '−8/3 °C/h'],
        ['fraction-over-fraction', 2, '4/5 of an hour', '−3/4 °C/h']
    ] as const)('preserves the nested fraction roles for %s', (profile, innerBars, duration, result) => {
        const data = buildBinary(profile, binaryFrames[profile][0], 'temperature');
        const mathQuestion = renderToStaticMarkup(<RationalMathematicalProblemCore payload={payload('rational-mathematical-problem', false, data)} />);
        expect(mathQuestion).toContain('data-role="rational-complex-quotient"');
        expect(mathQuestion.match(/data-role="quotient-fraction"/g)).toHaveLength(innerBars);
        expect(mathQuestion).not.toContain('data-role="rational-binary-result"');

        const storyQuestion = renderToStaticMarkup(<RationalContextProblemCore payload={payload('rational-context-problem', false, data)} />);
        expect(storyQuestion.match(/data-role="quotient-fraction"/g)).toHaveLength(innerBars);
        expect(storyQuestion).toContain(duration);
        expect(storyQuestion).toContain('data-role="rational-story-slot"');
        expect(storyQuestion).toContain('>?</span>');
        expect(storyQuestion).not.toContain('data-role="rational-complex-divisor"');
        expect(storyQuestion).not.toContain('data-role="rational-binary-result"');

        const solution = renderToStaticMarkup(<RationalContextProblemCore payload={payload('rational-context-problem', true, data)} />);
        expect(solution).toContain('data-role="rational-complex-divisor"');
        expect(solution).toContain('data-role="rational-reciprocal-work"');
        expect(solution).not.toContain('data-role="rational-story-slot"');
        expect(solution).toContain(result);
    });

    it.each([
        ['addition', 'temperature', 'starts at −2 °C and then rises by 0.75 °C', '−1.25 °C'],
        ['subtraction', 'elevation', 'starts at 3/4 m and ends at −1.50 m', '−2.25 m'],
        ['multiplication', 'temperature', 'rate of −2 °C/h for 0.75 hours', '−1.5 °C'],
        ['decimal-by-integer', 'elevation', 'changes by −2.50 m over 2 hours', '−1.25 m/h']
    ] as const)('keeps the quantities and final units correct in the %s story', (profile, context, premise, result) => {
        const data = buildBinary(profile, binaryFrames[profile][0], context);
        const question = renderToStaticMarkup(<RationalContextProblemCore payload={payload('rational-context-problem', false, data)} />);
        const solution = renderToStaticMarkup(<RationalContextProblemCore payload={payload('rational-context-problem', true, data)} />);
        expect(question).toContain(premise);
        expect(question).not.toContain('data-role="rational-binary-work"');
        expect(solution).toContain(result);
    });
});

describe('rational form choice', () => {
    it('leaves the form open, then uses the place-value shortcut of the exact decimal factor', () => {
        const data = buildForm('decimal', formFrames.decimal[0]);
        const question = renderToStaticMarkup(<RationalFormChoiceCore payload={payload('rational-form-choice', false, data)} />);
        const solution = renderToStaticMarkup(<RationalFormChoiceCore payload={payload('rational-form-choice', true, data)} />);
        expect(question).toContain('data-role="rational-form-conversion"');
        expect(question).toContain('3/16');
        expect(question).toContain('Choose whether to use the fraction or its exact decimal form');
        expect(question).not.toContain('0.1875');
        expect(solution).toContain('0.1875');
        expect(solution).toContain('40 = 4 × 10');
        expect(solution).toContain('6.15');
    });

    it('offers an equivalent form for the percentage and shows how a unit fraction helps', () => {
        const data = buildForm('percentage', formFrames.percentage[0]);
        const question = renderToStaticMarkup(<RationalFormChoiceCore payload={payload('rational-form-choice', false, data)} />);
        const solution = renderToStaticMarkup(<RationalFormChoiceCore payload={payload('rational-form-choice', true, data)} />);
        expect(question).toContain('25%');
        expect(question).toContain('Fraction or decimal');
        expect(question).not.toContain('1/4');
        expect(solution).toContain('25 out of 100');
        expect(solution).toContain('one of 4 equal parts');
        expect(solution).toContain('1/4');
        expect(solution).toContain('10.5');
    });
});
