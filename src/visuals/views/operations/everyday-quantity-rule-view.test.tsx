import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {EverydayQuantityRuleProblem} from '../../../types/everyday-quantity-rules.ts';
import {EverydayQuantityRuleView} from './everyday-quantity-rule-view.tsx';

const priced: EverydayQuantityRuleProblem = {
    kind: 'everyday-quantity-rule', context: 'notebook-price', amountPerInput: 5, initialOutput: 0,
    pairs: [{input: 3, output: 15}, {input: 4, output: 20}, {input: 5, output: 25}, {input: 6, output: 30}],
    scaling: {reference: {input: 3, output: 15}, target: {input: 9, output: 45}, factor: 3}
};
const savings: EverydayQuantityRuleProblem = {
    kind: 'everyday-quantity-rule', context: 'weekly-savings', amountPerInput: 4, initialOutput: 5,
    pairs: [{input: 3, output: 17}, {input: 4, output: 21}, {input: 5, output: 25}, {input: 6, output: 29}]
};

function render(data: EverydayQuantityRuleProblem, task: 'roles' | 'verbal-rule' | 'table-rule' | 'scale', isSolutionView: boolean, seed = 0) {
    return renderToStaticMarkup(<EverydayQuantityRuleView data={data} task={task} seed={seed}
        isSolutionView={isSolutionView} viewId="everyday-rule-test" />);
}

describe('different requests about the same everyday quantity rule', () => {
    it('asks for both roles with neutral choices and identifies those exact quantities in the solution', () => {
        const question = render(priced, 'roles', false);
        const solution = render(priced, 'roles', true);
        expect(question).toContain('3 notebooks cost 15 euros');
        expect(question).toContain('6 notebooks cost 30 euros');
        expect(question).toContain('data-role="quantity-choice"');
        expect(question).not.toContain('data-role="input-quantity"');
        expect(solution).toContain('data-role="input-quantity">Number of notebooks');
        expect(solution).toContain('data-role="dependent-quantity">Total cost');
        expect(render(priced, 'roles', false, 1)).not.toBe(question);
    });

    it('asks for a verbal explanation of the change and gives the exact starting amount and weekly increase only in the solution', () => {
        const question = render(savings, 'verbal-rule', false);
        const solution = render(savings, 'verbal-rule', true);
        expect(question).toContain('After 3 weeks, Noah has 17 euros.');
        expect(question).toContain('After 6 weeks, Noah has 29 euros.');
        expect(question).not.toContain('Noah starts with 5 euros.');
        expect(solution).toContain('Noah starts with 5 euros.');
        expect(solution).toContain('4 euros per week');
        expect(solution).not.toContain('<table');
    });

    it('preserves every table pair in both modes and checks the same rule across all four rows in the solution', () => {
        const question = render(savings, 'table-rule', false);
        const solution = render(savings, 'table-rule', true);
        expect(question.match(/data-role="given-pair"/g)).toHaveLength(4);
        expect(question).not.toContain('data-role="checked-pair"');
        expect(solution.match(/data-role="given-pair"/g)).toHaveLength(4);
        expect(solution.match(/data-role="checked-pair"/g)).toHaveLength(4);
        expect(solution).toContain('3 × 4 + 5 = 17');
        expect(solution).toContain('6 × 4 + 5 = 29');
        expect(render(priced, 'table-rule', true)).toContain('6 × 5 = 30');
    });

    it('keeps the scaled output and common factor unknown until showing both computations and the contextual answer', () => {
        const question = render(priced, 'scale', false);
        const solution = render(priced, 'scale', true);
        expect(question).toContain('3 notebooks cost 15 euros');
        expect(question).toContain('How much do 9 notebooks cost');
        expect(question).not.toContain('45 euros');
        expect(question).not.toContain('data-role="scale-factor"');
        expect(solution).toContain('data-role="scale-factor">9 ÷ 3 = 3');
        expect(solution).toContain('data-role="scaled-output">15 × 3 = 45');
        expect(solution).toContain('9 notebooks cost 45 euros');
    });

    it('rejects inconsistent pairs and a scaling view without an exact reference', () => {
        expect(() => render({...priced, amountPerInput: 6}, 'roles', false)).toThrow('one exact everyday rule');
        expect(() => render(savings, 'scale', false)).toThrow('needs a reference and an exact new corresponding quantity');
    });
});
