import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {calculateRationalPartialSteps} from '../../../../types/problem-guards/rational-partial-calculation.ts';
import type {ArithmeticOperation, RationalPartialCalculationProblem} from '../../../../types/problems.ts';
import {RationalPartialStepExplanationCore} from './view.tsx';

const viewId = 'rational-partial-step-explanation';
const r = (numerator: number, denominator = 1) => ({numerator, denominator});
const parts = [r(-2), r(-1, 3)] as const;
const fixed = r(-2, 3);
const split = r(-7, 3);

const show = (data: RationalPartialCalculationProblem, isSolutionView: boolean) => {
    const payload: ViewRenderPayload<typeof viewId> = {
        problem: {type: 'arithmetic', data, labels: []}, viewId, targetLabels: [], seed: 1, isSolutionView
    };
    return renderToStaticMarkup(<RationalPartialStepExplanationCore payload={payload} />);
};

const cases = [
    ['addition', 'second addend', '−2/3 + (−2) = −8/3', '−8/3 + (−1/3) = −3',
        '−2/3 + (−2 + (−1/3)) = (−2/3 + (−2)) + (−1/3) = −3', 'remaining part'],
    ['subtraction', 'number being subtracted', '−2/3 − (−2) = 4/3', '4/3 − (−1/3) = 5/3',
        '−2/3 − (−2 + (−1/3)) = (−2/3 − (−2)) − (−1/3) = 5/3', 'opposite of that part'],
    ['multiplication', 'second factor', '−2/3 × (−2) = 4/3', '−2/3 × (−1/3) = 2/9',
        '4/3 + 2/9 = 14/9', 'unchanged factor scales each part'],
    ['division', 'dividend', '−2 ÷ (−2/3) = 3', '−1/3 ÷ (−2/3) = 1/2',
        '3 + 1/2 = 7/2', 'same nonzero divisor']
] as const satisfies readonly (readonly [ArithmeticOperation, string, string, string, string, string])[];

it.each(cases)('asks for and supplies a reason for rational %s', (operation, splitName, first, second, recombine, reason) => {
    const operands = operation === 'division' ? [split, fixed] as const : [fixed, split] as const;
    const data = calculateRationalPartialSteps(operation, operands, parts);
    const question = show(data, false);
    const solution = show(data, true);
    for (const html of [question, solution]) {
        expect(html).toContain('data-role="original-calculation"');
        expect(html).toContain(`Split the ${splitName}`);
        expect(html).toContain('aria-label="−7/3 = −2 + (−1/3)"');
        expect(html).toContain(`aria-label="${first}"`);
        expect(html).toContain(`aria-label="${second}"`);
    }
    expect(question).toContain('Explain in words');
    expect(question).not.toContain('data-role="recombination"');
    expect(question).not.toContain(reason);
    expect(solution).toContain('data-role="recombination"');
    expect(solution).toContain(`aria-label="${recombine}"`);
    expect(solution).toContain(reason);
});
