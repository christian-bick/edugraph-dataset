import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {buildArithmeticInverseCheck} from '../../../../types/problem-guards/arithmetic-inverse-check.ts';
import type {ArithmeticInverseCheckProblem} from '../../../../types/problems.ts';
import {OperationsInverseCheckCore} from './view.tsx';

const render = (data: ArithmeticInverseCheckProblem, isSolutionView: boolean): string => renderToStaticMarkup(
    <OperationsInverseCheckCore config={{}} payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'operations-inverse-check',
        targetLabels: [], seed: 1, isSolutionView
    }} />
);

describe('check a proposed answer with the inverse operation', () => {
    it.each([
        ['addition', [26, 22], 48, '26 + 22 = 48', '48 − 22 = 26', 'The inverse gives back the starting number, 26. The proposed answer is correct.'],
        ['addition', [26, 22], 49, '26 + 22 = 49', '49 − 22 = 27', '27 differs from the starting number, 26. The proposed answer is incorrect.'],
        ['subtraction', [48, 22], 26, '48 − 22 = 26', '26 + 22 = 48', 'The inverse gives back the starting number, 48. The proposed answer is correct.'],
        ['subtraction', [48, 22], 25, '48 − 22 = 25', '25 + 22 = 47', '47 differs from the starting number, 48. The proposed answer is incorrect.'],
        ['multiplication', [11, 6], 66, '11 × 6 = 66', '66 ÷ 6 = 11', 'The inverse gives back the starting number, 11. The proposed answer is correct.'],
        ['multiplication', [11, 6], 72, '11 × 6 = 72', '72 ÷ 6 = 12', '12 differs from the starting number, 11. The proposed answer is incorrect.'],
        ['division', [66, 6], 11, '66 ÷ 6 = 11', '11 × 6 = 66', 'The inverse gives back the starting number, 66. The proposed answer is correct.'],
        ['division', [66, 6], 10, '66 ÷ 6 = 10', '10 × 6 = 60', '60 differs from the starting number, 66. The proposed answer is incorrect.']
    ] as const)('shows inverse work for %s with operands %j and candidate %d only in the solution',
        (operation, operands, candidate, equation, inverse, decision) => {
            const data = buildArithmeticInverseCheck(operation, operands, candidate)!;
            const question = render(data, false);
            expect(question).toContain('Proposed answer');
            expect(question).toContain(equation);
            expect(question).toContain('Write the inverse calculation and decide whether the proposed answer is correct.');
            expect(question).not.toContain('data-role="inverse-calculation"');
            expect(question).not.toContain('data-role="correctness-decision"');
            expect(question).not.toContain(inverse);
            expect(question).not.toContain(decision);

            const solution = render(data, true);
            expect(solution).toContain('Proposed answer');
            expect(solution).toContain(equation);
            expect(solution).toContain(inverse);
            expect(solution).toContain(decision);
        });

    it('rejects a supplied inverse calculation that misstates its result', () => {
        const data = buildArithmeticInverseCheck('multiplication', [11, 6], 72)!;
        const invalid = {...data, inverse: {...data.inverse, result: 11}};
        expect(() => render(invalid, true)).toThrow('exact inverse calculation');
    });
});
