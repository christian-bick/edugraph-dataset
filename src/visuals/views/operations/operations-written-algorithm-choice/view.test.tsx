import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {buildStandardAddSubtractProblem} from '../../../../generators/arithmetic/standard-add-subtract-work.ts';
import {buildStandardMultiplicationProblem} from '../../../../generators/arithmetic/standard-multiplication-work.ts';
import type {WrittenAlgorithmChoiceProblem} from '../../../../types/problems.ts';
import {OperationsWrittenAlgorithmChoiceCore} from './view.tsx';

const addition: WrittenAlgorithmChoiceProblem = {
    kind: 'written-algorithm-choice', operation: 'addition', cases: [
        buildStandardAddSubtractProblem('addition', 344_556, 200_000),
        buildStandardAddSubtractProblem('addition', 456_789, 212_345)
    ]
};

const subtraction: WrittenAlgorithmChoiceProblem = {
    kind: 'written-algorithm-choice', operation: 'subtraction', cases: [
        buildStandardAddSubtractProblem('subtraction', 743_568, 300_000),
        buildStandardAddSubtractProblem('subtraction', 834_567, 217_899)
    ]
};

const multiplication: WrittenAlgorithmChoiceProblem = {
    kind: 'written-algorithm-choice', operation: 'multiplication', cases: [
        buildStandardMultiplicationProblem(3546, 30),
        buildStandardMultiplicationProblem(3546, 37)
    ]
};

function render(data: WrittenAlgorithmChoiceProblem, isSolutionView: boolean, seed = 0) {
    return renderToStaticMarkup(<OperationsWrittenAlgorithmChoiceCore config={{}} payload={{
        viewId: 'operations-written-algorithm-choice',
        problem: {type: 'arithmetic', data, labels: []},
        targetLabels: [], seed, isSolutionView
    }} />);
}

describe('choose between written work and a place-value shortcut', () => {
    it('shows both aligned setups and the criterion without exposing the choice or either result', () => {
        const question = render(addition, false);
        expect(question).toContain('only one place changes and no exchange is needed');
        expect(question.match(/data-role="written-setup"/g)).toHaveLength(2);
        expect(question).toContain('data-role="written-top">344556');
        expect(question).toContain('data-role="written-bottom">212345');
        expect(question).not.toContain('data-role="written-choice"');
        expect(question).not.toContain('544,556');
        expect(question).not.toContain('669,134');
        expect(question).not.toContain('bg-emerald-50');
    });

    it.each([
        [addition, 'Change the hundred-thousands digit from 3 to 5.', '344,556 + 200,000 = 544,556', 'Carry record'],
        [subtraction, 'Change the hundred-thousands digit from 7 to 4.', '743,568 − 300,000 = 443,568', 'Borrow record'],
        [multiplication, 'Multiply 3,546 by 3 to get 10,638, then shift the product digits one place left.', '3,546 × 30 = 106,380', 'Sum carries']
    ] as const)('uses the shortcut for the simple case and shows complete written work for the other', (data, reason, equation, work) => {
        const solution = render(data, true);
        expect(solution).toContain('Calculation B uses the written algorithm');
        expect(solution).toContain('Calculation A uses the shortcut');
        expect(solution).toContain(reason);
        expect(solution).toContain(`data-role="shortcut-equation">${equation}`);
        expect(solution).toContain(work);
    });

    it('keeps the correct choice when the display order is reversed', () => {
        const solution = render(multiplication, true, 1);
        expect(solution).toContain('Calculation A uses the written algorithm');
        expect(solution).toContain('Calculation B uses the shortcut');
        expect(solution).toContain('37 has nonzero digits in the ones and tens places.');
    });

    it('rejects a pair of legal calculations when both fit the shortcut', () => {
        expect(() => render({...multiplication, cases: [multiplication.cases[0], multiplication.cases[0]]}, true))
            .toThrow('Expected exactly one calculation that fits the stated shortcut rule.');
    });
});
