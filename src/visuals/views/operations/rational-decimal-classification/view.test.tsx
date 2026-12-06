import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {RationalDecimalExpansionProblem, RationalDecimalTrace} from '../../../../types/problems.ts';
import {RationalDecimalClassificationCore} from './view.tsx';

function steps(divisor: number, digits: readonly [0, ...number[]], remainders: readonly [1, ...number[]]): RationalDecimalTrace['steps'] {
    return [{
        endColumnIndex: 0, quotientPlaceExponent: 0, source: 'original', previousRemainder: 0,
        broughtDownDigits: [1], partialDividend: 1, quotientDigit: 0, product: 0, remainder: 1
    }, ...digits.slice(1).map((quotientDigit, index) => {
        const previousRemainder = remainders[index]!;
        return {
            endColumnIndex: index + 1, quotientPlaceExponent: -(index + 1), source: 'extension-zero' as const,
            previousRemainder, broughtDownDigits: [0], partialDividend: previousRemainder * 10,
            quotientDigit, product: divisor * quotientDigit, remainder: remainders[index + 1]!
        };
    })];
}

const problem: RationalDecimalExpansionProblem = {
    kind: 'rational-decimal-expansions',
    base: 10,
    terminating: {fraction: {numerator: 1, denominator: 16}, sourceDigits: [1], decimalIndex: 1, quotientStartColumn: 0,
        quotientDigits: [0, 0, 6, 2, 5], steps: steps(16, [0, 0, 6, 2, 5], [1, 10, 4, 8, 0]), end: {kind: 'terminating'}},
    recurring: {fraction: {numerator: 1, denominator: 6}, sourceDigits: [1], decimalIndex: 1, quotientStartColumn: 0,
        quotientDigits: [0, 1, 6], steps: steps(6, [0, 1, 6], [1, 4, 4]),
        end: {kind: 'recurring', fractionalStart: 1, cycleLength: 1, repeatedRemainder: 4}}
};

function render(isSolutionView: boolean, data = problem, seed = 0) {
    const payload: ViewRenderPayload<'rational-decimal-classification'> = {
        viewId: 'rational-decimal-classification', isSolutionView,
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed
    };
    return renderToStaticMarkup(<RationalDecimalClassificationCore payload={payload} />);
}

describe('rational decimal classification', () => {
    it('shows all evidence, including both ones digits, without marking the classifications', () => {
        const question = render(false);
        expect(question.match(/data-role="rational-decimal-trace-step"/g)).toHaveLength(8);
        expect(question.match(/>Ones<\/th>/g)).toHaveLength(2);
        expect(question.match(/data-role="rational-decimal-trace-digit">0/g)).toHaveLength(3);
        expect(question).not.toContain('data-role="rational-decimal-marked-remainder"');
        expect(question).not.toContain('data-role="rational-decimal-notation"');
        expect(question).not.toContain('data-role="rational-decimal-classification-answer"');
    });

    it('shows exact terminating and recurring expansions with only the cycle marked', () => {
        const solution = render(true);
        expect(solution.match(/data-role="rational-decimal-marked-remainder"/g)).toHaveLength(3);
        expect(solution).toContain('>0.0625</span>');
        expect(solution).toContain('>0.1<span class="overline" data-role="rational-decimal-repeating-digits">6</span>');
        expect(solution).toContain('first reaches 0 after the ten-thousandths digit');
        expect(solution).toContain('remainder 4 first appears after the tenths digit and returns after the hundredths digit');
        expect(solution).toContain('Every rational number has a decimal expansion that terminates or eventually repeats.');
    });

    it('keeps negative inputs and outputs without changing digit and remainder evidence', () => {
        const signed: RationalDecimalExpansionProblem = {
            ...problem,
            terminating: {...problem.terminating, fraction: {numerator: -1, denominator: 16}},
            recurring: {...problem.recurring, fraction: {numerator: -1, denominator: 6}}
        };
        const question = render(false, signed);
        const solution = render(true, signed);
        expect(question.match(/>−1<\/span>/g)).toHaveLength(2);
        expect(question.match(/data-role="rational-decimal-trace-digit">0/g)).toHaveLength(3);
        expect(solution).toContain('>−0.0625</span>');
        expect(solution).toContain('>−0.1<span class="overline"');
    });

    it('allows either category to appear first while keeping the order deterministic', () => {
        const even = render(false);
        const odd = render(false, problem, 1);
        expect(even.indexOf('>16</span>')).toBeLessThan(even.indexOf('>6</span>'));
        expect(odd.indexOf('>6</span>')).toBeLessThan(odd.indexOf('>16</span>'));
        expect(odd).toEqual(render(false, problem, 1));
    });
});
