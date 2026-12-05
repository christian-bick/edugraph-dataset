import {describe, expect, it} from 'vitest';
import type {DecimalStandardDivisionStep, RationalDecimalExpansionProblem} from '../problems.ts';
import {isRationalDecimalExpansionProblem} from './rational-decimal-expansion.ts';

const step = (index: number, previousRemainder: number, digit: number, divisor: number, remainder: number): DecimalStandardDivisionStep => ({
    endColumnIndex: index,
    quotientPlaceExponent: index === 0 ? 0 : -index,
    source: index === 0 ? 'original' : 'extension-zero',
    previousRemainder,
    broughtDownDigits: [index === 0 ? 1 : 0],
    partialDividend: index === 0 ? 1 : previousRemainder * 10,
    quotientDigit: digit,
    product: digit * divisor,
    remainder
});

const common = {sourceDigits: [1], decimalIndex: 1, quotientStartColumn: 0} as const;
const problem = {
    kind: 'rational-decimal-expansions', base: 10,
    terminating: {...common, fraction: {numerator: -1, denominator: 4}, quotientDigits: [0, 2, 5],
        steps: [step(0, 0, 0, 4, 1), step(1, 1, 2, 4, 2), step(2, 2, 5, 4, 0)], end: {kind: 'terminating'}},
    recurring: {...common, fraction: {numerator: -1, denominator: 6}, quotientDigits: [0, 1, 6],
        steps: [step(0, 0, 0, 6, 1), step(1, 1, 1, 6, 4), step(2, 4, 6, 6, 4)],
        end: {kind: 'recurring', fractionalStart: 1, cycleLength: 1, repeatedRemainder: 4}}
} as const satisfies RationalDecimalExpansionProblem;

describe('rational decimal expansion guard', () => {
    it('requires exact step arithmetic and the first zero or repeated remainder', () => {
        expect(isRationalDecimalExpansionProblem(problem)).toBe(true);
        const {terminating, recurring} = problem;
        expect(isRationalDecimalExpansionProblem({...problem, terminating: {...terminating, quotientDigits: [0, 3, 5]}})).toBe(false);
        expect(isRationalDecimalExpansionProblem({...problem, terminating: {...terminating,
            steps: [...terminating.steps, step(3, 0, 0, 4, 0)], quotientDigits: [0, 2, 5, 0]}})).toBe(false);
        expect(isRationalDecimalExpansionProblem({...problem, recurring: {...recurring, end: {...recurring.end, fractionalStart: 0}}})).toBe(false);
        expect(isRationalDecimalExpansionProblem({...problem, recurring: {...recurring,
            steps: [...recurring.steps, step(3, 4, 6, 6, 4)], quotientDigits: [0, 1, 6, 6]}})).toBe(false);
    });

    it('retains the input sign while tracing both magnitudes', () => {
        expect(isRationalDecimalExpansionProblem({...problem,
            recurring: {...problem.recurring, fraction: {numerator: 1, denominator: 6}}})).toBe(false);
    });
});
