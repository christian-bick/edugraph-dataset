import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ArithmeticErrorRepairProblem} from '../../../../types/problems.ts';
import {OperationsErrorRepairCore} from './view.tsx';

const addition: ArithmeticErrorRepairProblem = {
    kind: 'arithmetic-error-trace', operation: 'addition', defect: 'uncompensated-addend-increase',
    original: {operands: [68, 57], result: 125}, validRewrite: {operands: [70, 55], result: 125},
    flawedRewrite: {operands: [71, 55], result: 126}, correctedRewrite: {operands: [71, 54], result: 125},
    verification: {operands: [64, 61], result: 125}
};

const subtraction: ArithmeticErrorRepairProblem = {
    kind: 'arithmetic-error-trace', operation: 'subtraction', defect: 'unmatched-minuend-increase',
    original: {operands: [65, 34], result: 31}, validRewrite: {operands: [69, 38], result: 31},
    flawedRewrite: {operands: [70, 38], result: 32}, correctedRewrite: {operands: [70, 39], result: 31},
    verification: {operands: [75, 44], result: 31}
};

const multiplication: ArithmeticErrorRepairProblem = {
    kind: 'arithmetic-error-trace', operation: 'multiplication', defect: 'incorrect-halving-of-factor',
    original: {operands: [15, 8], result: 120}, validRewrite: {operands: [30, 4], result: 120},
    flawedRewrite: {operands: [60, 3], result: 180}, correctedRewrite: {operands: [60, 2], result: 120},
    verification: {operands: [8, 15], result: 120}
};

const division: ArithmeticErrorRepairProblem = {
    kind: 'arithmetic-error-trace', operation: 'division', defect: 'incorrect-halving-of-divisor',
    original: {operands: [80, 8], result: 10}, validRewrite: {operands: [40, 4], result: 10},
    flawedRewrite: {operands: [20, 1], result: 20}, correctedRewrite: {operands: [20, 2], result: 10},
    verification: {operands: [30, 3], result: 10}
};

function render(data: ArithmeticErrorRepairProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<OperationsErrorRepairCore config={{}} payload={{
        viewId: 'operations-error-repair',
        problem: {type: 'arithmetic', data, labels: []},
        targetLabels: [], seed: 1, isSolutionView
    }} />);
}

function steps(html: string, role: 'trace-step' | 'corrected-step') {
    return [...html.matchAll(new RegExp(`data-role="${role}">([^<]+)<`, 'g'))].map(([, step]) => step);
}

describe('arithmetic error repair', () => {
    it('shows the original input and unmarked flawed work without exposing the repair or correct result', () => {
        const question = render(addition, false);
        expect(question).toContain('data-role="original-calculation">68 + 57');
        expect(steps(question, 'trace-step')).toEqual(['= 70 + 55', '= 71 + 55', '= 126']);
        expect(question).toContain('Which step first changes the value?');
        expect(question).not.toContain('data-role="first-error"');
        expect(question).not.toContain('data-role="error-repair"');
        expect(question).not.toContain('125');
    });

    it.each([
        [addition, '= 71 + 54', '68 + 57 = 64 + 61 = 125', 'Lowering the other addend to 54 offsets that increase.'],
        [subtraction, '= 70 − 39', '65 − 34 = 75 − 44 = 31', 'Increasing the number subtracted to 39 preserves it.'],
        [multiplication, '= 60 × 2', '15 × 8 = 8 × 15 = 120', 'Half of 4 is 2. Using 3 changes the product.'],
        [division, '= 20 ÷ 2', '80 ÷ 8 = 30 ÷ 3 = 10', 'Half of 4 is 2. Using 1 changes the quotient.']
    ] as const)('marks the first error, repairs the suffix and checks the result for the given operation', (data, rewrite, verification, cause) => {
        const solution = render(data, true);
        expect(solution).toMatch(/Step 2<\/span><span[^>]*data-role="trace-step"[^>]*>[^<]+<\/span><span[^>]*data-role="first-error"/);
        expect(solution).toContain(cause);
        expect(steps(solution, 'corrected-step')).toEqual([rewrite, `= ${data.original.result}`]);
        expect(solution).toContain(`data-role="check-calculation">${verification}`);
    });

    it('rejects a faulty result that does not follow from the shown bad rewrite', () => {
        expect(() => render({...division, flawedRewrite: {...division.flawedRewrite, result: 11}}, false))
            .toThrow('Expected one first loss of equivalence');
    });
});
