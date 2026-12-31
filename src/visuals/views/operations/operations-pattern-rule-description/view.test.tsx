import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ArithmeticRecurrencePatternProblem} from '../../../../types/problems.ts';
import {OperationsPatternRuleDescriptionCore} from './view.tsx';

const additive: ArithmeticRecurrencePatternProblem = {
    kind: 'recurrence', recurrence: {kind: 'add-constant', start: 4, operand: 3},
    terms: [4, 7, 10, 13, 16, 19], emergentFeature: {kind: 'alternating-parity'}
};

const multiplicative: ArithmeticRecurrencePatternProblem = {
    kind: 'recurrence', recurrence: {kind: 'multiply-constant', start: 3, operand: 4},
    terms: [3, 12, 48, 192, 768], emergentFeature: {kind: 'even-after-start'}
};

function render(data: ArithmeticRecurrencePatternProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<OperationsPatternRuleDescriptionCore config={{}} payload={{
        viewId: 'operations-pattern-rule-description',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('written arithmetic sequence rule', () => {
    it.each([additive, multiplicative])('shows every term in the question with no operation or numeric step cue', data => {
        const question = render(data, false);
        expect(question).toContain('In words, describe a rule that takes each term to the next.');
        for (const term of data.terms) expect(question).toContain(`>${term}</div>`);
        expect(question).not.toContain('>?</div>');
        expect(question).not.toContain('data-role="written-pattern-rule"');
        expect(question).not.toContain('data-role="transition-check"');
        expect(question).not.toMatch(/Add \d|Multiply by|[+×]/);
    });

    it.each([
        [additive, 'Add 3 to get each next term.', ['4 + 3 = 7', '7 + 3 = 10', '10 + 3 = 13', '13 + 3 = 16', '16 + 3 = 19']],
        [multiplicative, 'Multiply by 4 to get each next term.', ['3 × 4 = 12', '12 × 4 = 48', '48 × 4 = 192', '192 × 4 = 768']]
    ] as const)('states the rule and checks all exact transitions', (data, rule, expected) => {
        const solution = render(data, true);
        expect(solution).toContain(rule);
        for (const term of data.terms) expect(solution).toContain(`>${term}</div>`);
        const checks = [...solution.matchAll(/data-role="transition-check">([^<]+)</g)].map(([, check]) => check);
        expect(checks).toEqual(expected);
    });

    it('rejects recurrences with corrupted terms or an endpoint selected for another task', () => {
        expect(() => render({...additive, terms: [4, 7, 10, 14, 17, 20]}, true)).toThrow('Expected one complete additive or multiplicative recurrence');
        expect(() => render({...multiplicative, selectedTermIndex: 2}, false)).toThrow('Expected one complete additive or multiplicative recurrence');
    });
});
