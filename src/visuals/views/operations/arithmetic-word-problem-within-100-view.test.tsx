import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {letterEquationDomain, letterEquationFormulas, letterEquationFrame} from '../../../generators/arithmetic/arithmetic-word-problems-letter-equation/domain.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import type {ArithmeticWordProblem, ArithmeticWordProblemLetterEquation} from '../../../types/problems.ts';
import {ArithmeticWordProblemWithin100View, type ArithmeticWordProblemWithin100Config} from './arithmetic-word-problem-within-100-view.tsx';

const render = (data: ArithmeticWordProblem, isSolutionView: boolean, seed = 17,
    config: ArithmeticWordProblemWithin100Config = {invertProcedure: false, useLengthContext: false}) =>
    renderToStaticMarkup(<ArithmeticWordProblemWithin100View config={config}
        payload={{problem: {type: 'arithmetic', data, labels: []}, viewId: 'word-problem-test',
            targetLabels: [], isSolutionView, seed}} />);
const text = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const symbols = {addition: '+', subtraction: '−', multiplication: '×', division: '÷'} as const;
const ranges = [createCanonicalNumericRange(10), createCanonicalNumericRange(1000, 5), createCanonicalNumericRange(1000000, 20)];
const operations = letterEquationFormulas.slice(0, 10).map(({operations}) => ({operations}));

describe('letter-equation construction before solving', () => {
    it.each(operations)('withholds the constructed equation and calculations for $operations at both range endpoints', ({operations}) => {
        for (const range of ranges) {
            const domain = letterEquationDomain(operations, range);
            expect(domain.count).toBeGreaterThan(0);
            for (const index of [0, domain.count - 1]) {
                const data = letterEquationFrame(domain, operations, index);
                const questionMarkup = render(data, false), question = text(questionMarkup);
                const solutionMarkup = render(data, true), solution = text(solutionMarkup);
                const [a, b, c] = data.operands, [first, second] = operations.map(operation => symbols[operation]);
                const combined = `(${a} ${first} ${b}) ${second} ${c} = n`;
                const calculations = [`${a} ${first} ${b} = ${data.intermediate}`, `${data.intermediate} ${second} ${c} = ${data.answer}`];

                expect(question).toContain('Write an equation with n to represent the story. Then solve for n.');
                for (const operand of data.operands) expect(question).toContain(String(operand));
                expect(questionMarkup).toMatch(/aria-label="Equation response space"[^>]*><\/div>/);
                expect(questionMarkup).toContain('aria-label="Answer response space"');
                expect(question).toContain('Your equation');
                expect(question).toContain('n = ______');
                // A result can equal a story operand: forbid supplied workings, not every matching numeral.
                for (const supplied of [combined, ...calculations, `n = ${data.answer}`, 'Combined equation', 'Step 1', 'Step 2']) {
                    expect(question).not.toContain(supplied);
                }

                expect(solution).toContain(combined);
                for (const calculation of calculations) expect(solution).toContain(calculation);
                expect(solution).toContain(`n = ${data.answer}`);
                const quantity = operations[1] === 'division' ? 'number of items in each final group' : 'number of items in the final collection';
                expect(question).toContain(`Use n for the ${quantity}.`);
                expect(solution).toContain(`The ${quantity} is ${data.answer}.`);
                expect(solutionMarkup).not.toContain('response space');
                expect(solution).not.toContain('______');
            }
        }
    });

    it('covers exactly the ten native operation combinations without changing the payload or display entropy', () => {
        expect(operations).toHaveLength(10);
        expect(new Set(operations.map(({operations}) => operations.join())).size).toBe(10);
        const data: ArithmeticWordProblemLetterEquation = {kind: 'letter-equation', operands: [23, 32, 45],
            operations: ['addition', 'addition'], intermediate: 55, answer: 100};
        const original = structuredClone(data);
        setSeed('letter-equation-projection');
        const before = getRandomState();
        for (const solution of [false, true]) expect(render(data, solution, 1)).toBe(render(data, solution, 999));
        expect(getRandomState()).toBe(before);
        expect(data).toEqual(original);
    });
});

describe('shared word-problem sibling projections', () => {
    it.each([false, true])('preserves one-step quantity boxes with inversion %s', invertProcedure => {
        const data = {num1: 17, num2: 29, answer: 46, operation: 'addition'} as const;
        const unknown = invertProcedure ? 'num2' : 'answer';
        for (const useLengthContext of [false, true]) {
            const config = {invertProcedure, useLengthContext};
            const question = render(data, false, 17, config), solution = render(data, true, 17, config);
            const box = (markup: string, part: string) => text(markup.match(new RegExp(`<div aria-label="${part} value"[^>]*>[\\s\\S]*?</div>`))![0]);
            for (const part of ['num1', 'num2', 'answer'] as const) {
                const value = `${data[part]}${useLengthContext ? ' cm' : ''}`;
                expect(box(question, part)).toBe(part === unknown ? '?' : value);
                expect(box(solution, part)).toBe(value);
            }
            expect(question).not.toContain('Equation response space');
        }
    });

    it.each([
        {seed: 0, answer: '4 full boxes can be shipped.'},
        {seed: 1, answer: '5 vans are needed.'},
        {seed: 2, answer: '5 stickers are left over.'}
    ])('preserves the remainder interpretation task for presentation $seed', ({seed, answer}) => {
        const data = {kind: 'interpreted-remainder', dividend: 29, divisor: 6, quotient: 4, remainder: 5} as const;
        const question = text(render(data, false, seed)), solution = text(render(data, true, seed));
        expect(question).toContain('29 = 6 × 4 + 5');
        expect(question).toContain('Context answer: __________');
        expect(question).not.toContain(answer);
        expect(solution).toContain(answer);
        expect(question).not.toContain('Write an equation with n');
    });
});
