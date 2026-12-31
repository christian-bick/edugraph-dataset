import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {EqualValueExpressionProblem} from '../../../types/problems.ts';
import {EqualValueExpressionWritingCore} from './equal-value-expression-writing/view.tsx';
import {EqualValueTermReplacementCore} from './equal-value-term-replacement/view.tsx';

type Term = EqualValueExpressionProblem['terms'][number];

const term = (operation: Term['operation'], left: number, right: number, value: number): Term => ({
    kind: 'operation', operation, left: {kind: 'number', value: left}, right: {kind: 'number', value: right}, value
});

const addition: EqualValueExpressionProblem = {
    kind: 'equal-value-expressions', terms: [term('addition', 28, 5, 33), term('addition', 30, 3, 33)], addend: 17, result: 50
};
const subtraction: EqualValueExpressionProblem = {
    kind: 'equal-value-expressions', terms: [term('subtraction', 50, 9, 41), term('addition', 40, 1, 41)], addend: 19, result: 60
};

const payload = (data: EqualValueExpressionProblem, isSolutionView: boolean) => ({
    problem: {type: 'arithmetic' as const, data, labels: []}, targetLabels: [], seed: 1, isSolutionView
});

const writing = (data: EqualValueExpressionProblem, solution: boolean) => renderToStaticMarkup(
    <EqualValueExpressionWritingCore config={{}} payload={{...payload(data, solution), viewId: 'equal-value-expression-writing'}} />
);

const replacing = (data: EqualValueExpressionProblem, solution: boolean) => renderToStaticMarkup(
    <EqualValueTermReplacementCore config={{}} payload={{...payload(data, solution), viewId: 'equal-value-term-replacement'}} />
);

describe('write two composite expressions with equal value', () => {
    it.each([
        [addition, 33, '28 + 5 = 30 + 3'],
        [subtraction, 41, '50 − 9 = 40 + 1']
    ] as const)('leaves both expressions unknown and shows one equation for %j only in solution', (data, value, equation) => {
        const question = writing(data, false);
        const solution = writing(data, true);
        expect(question).toContain(`both equal ${value}.`);
        expect(question).toContain('Use at least one operation on each side.');
        expect(question).toContain('Left expression blank');
        expect(question).toContain('Right expression blank');
        expect(question).not.toContain('data-role="written-equation"');
        expect(solution).toContain(`Two expressions with value ${value}`);
        expect(solution).toContain(`data-role="written-equation">${equation}</p>`);
        expect(solution).not.toContain('blank');
        expect(solution).not.toContain('substitution-work');
    });
});

describe('replace an equal term and finish the computation', () => {
    it.each([
        [addition, '(28 + 5)', '30 + 3', '28 + 5 = 30 + 3 = 33', '30 + (3 + 17)', '30 + 20'],
        [subtraction, '(50 − 9)', '40 + 1', '50 − 9 = 40 + 1 = 41', '40 + (1 + 19)', '40 + 20']
    ] as const)('marks the original term and shows the equivalent regrouping for %j only in solution',
        (data, marked, replacement, equality, regrouped, simplified) => {
            const question = replacing(data, false);
            expect(question).toContain(`data-role="marked-term">${marked}</span>`);
            expect(question.match(/data-role="marked-term"/g)).toHaveLength(1);
            expect(question).toContain('Equal replacement expression blank');
            expect(question).toContain('Show why the two terms are equal');
            expect(question).not.toContain(replacement);
            expect(question).not.toContain(regrouped);
            expect(question).not.toContain('data-role="replacement-result"');

            const solution = replacing(data, true);
            expect(solution).toContain(`data-role="marked-term">${marked}</span>`);
            expect(solution).toContain(`data-role="term-equality">${equality}</p>`);
            expect(solution).toContain(`${marked} + ${data.addend} = (${replacement}) + ${data.addend}`);
            expect(solution).toContain(`= ${regrouped}`);
            expect(solution).toContain(`= ${simplified}`);
            expect(solution).toContain(`data-role="replacement-result">= ${data.result}</li>`);
            expect(solution).not.toContain('Equal replacement expression blank');
        });

    it('rejects invalid equality in both task projections', () => {
        const invalid: EqualValueExpressionProblem = {...addition, terms: [addition.terms[0], term('addition', 30, 4, 34)]};
        expect(() => writing(invalid, true)).toThrow('terms with equal value');
        expect(() => replacing(invalid, false)).toThrow('terms with equal value');
    });
});
