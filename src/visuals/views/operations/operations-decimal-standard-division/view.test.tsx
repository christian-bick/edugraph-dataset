import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {DecimalStandardDivisionStep, RationalDecimalExpansionProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {OperationsDecimalStandardDivisionCore} from './view.tsx';

const steps = (numerator: number, divisor: number, digits: readonly [0, ...number[]]): [DecimalStandardDivisionStep, ...DecimalStandardDivisionStep[]] => {
    let remainder = 0;
    function step(quotientDigit: number, index: number): DecimalStandardDivisionStep {
        const previousRemainder = remainder;
        const broughtDownDigits = [index === 0 ? numerator : 0];
        const partialDividend = previousRemainder * 10 + broughtDownDigits[0];
        const product = quotientDigit * divisor;
        remainder = partialDividend - product;
        return {endColumnIndex: index, quotientPlaceExponent: 0 - index,
            source: index === 0 ? 'original' : 'extension-zero', previousRemainder, broughtDownDigits,
            partialDividend, quotientDigit, product, remainder};
    }
    const [ones, ...fractional] = digits;
    return [step(ones, 0), ...fractional.map((digit, index) => step(digit, index + 1))];
};

const terminatingDigits = [0, 3, 7, 5] as const;
const recurringDigits = [0, 0, 8, 3] as const;
const signed: RationalDecimalExpansionProblem = {
    kind: 'rational-decimal-expansions', base: 10,
    terminating: {fraction: {numerator: -3, denominator: 8}, sourceDigits: [3], decimalIndex: 1,
        quotientStartColumn: 0, quotientDigits: terminatingDigits, steps: steps(3, 8, terminatingDigits), end: {kind: 'terminating'}},
    recurring: {fraction: {numerator: -1, denominator: 12}, sourceDigits: [1], decimalIndex: 1,
        quotientStartColumn: 0, quotientDigits: recurringDigits, steps: steps(1, 12, recurringDigits),
        end: {kind: 'recurring', fractionalStart: 2, cycleLength: 1, repeatedRemainder: 4}}
};

function render(isSolutionView: boolean, data = signed, seed = 10) {
    const payload: ViewRenderPayload<'operations-decimal-standard-division'> = {
        viewId: 'operations-decimal-standard-division', problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed, isSolutionView
    };
    return renderToStaticMarkup(<OperationsDecimalStandardDivisionCore payload={payload} config={{}} />);
}

it('gives both cases the same unfinished long-division setup with an actual ones-place zero', () => {
    const question = render(false);
    expect(question.match(/data-role="quotient-starter"><span>0\.<\/span>/g)).toHaveLength(2);
    expect(question.match(/data-role="rational-division-starter"/g)).toHaveLength(2);
    expect(question).toContain('>−3</span>');
    expect(question).toContain('>−1</span>');
    expect(question).toContain('Divide the magnitudes, then restore the minus sign.');
    expect(question).not.toContain('data-role="decimal-division-step"');
    expect(question).not.toContain('data-role="rational-division-answer"');
    expect(question).not.toContain('data-role="rational-division-stop"');
    expect(question).not.toContain('data-role="rational-decimal-repeating-digits"');
    expect(question.indexOf('>−3</span>')).toBeLessThan(question.indexOf('>−1</span>'));
    const reverse = render(false, signed, 11);
    expect(reverse.indexOf('>−1</span>')).toBeLessThan(reverse.indexOf('>−3</span>'));
});

it('projects every digit step and its remainder, then restores the sign and marks only the recurring block', () => {
    const solution = render(true);
    expect(solution.match(/data-role="decimal-division-step"/g)).toHaveLength(8);
    expect(solution.match(/data-source="extension-zero"/g)).toHaveLength(6);
    expect(solution.match(/data-role="subtraction-rule"/g)).toHaveLength(8);
    expect(solution).toContain('Remainder 10. Append 0');
    expect(solution).toContain('Remainder 0 ends the expansion.');
    expect(solution).toContain('Remainder 4 repeats.');
    expect(solution).toContain('data-role="rational-decimal-notation">−0.375</span>');
    expect(solution).toContain('data-role="rational-decimal-notation">−0.08<span class="overline" data-role="rational-decimal-repeating-digits">3</span>');
    expect(solution).not.toContain('blank-normalization');
});

it('retains the nonnegative sign and rejects an incorrect recurrence before rendering', () => {
    const positive = {...signed,
        terminating: {...signed.terminating, fraction: {numerator: 3, denominator: 8}},
        recurring: {...signed.recurring, fraction: {numerator: 1, denominator: 12}}
    };
    expect(render(true, positive)).toContain('data-role="rational-decimal-notation">0.375</span>');
    expect(render(false, positive)).not.toContain('restore the minus sign');
    expect(() => render(true, {...signed, recurring: {...signed.recurring,
        end: {...signed.recurring.end, fractionalStart: 1}}})).toThrow(ViewValidationError);
});
