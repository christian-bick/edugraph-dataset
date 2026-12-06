import {describe, expect, it} from 'vitest';
import type {MultistepPercentProblem, MultistepPercentRelation, RatioRational} from '../problems.ts';
import {isMultistepPercentProblem} from './multistep-percent.ts';

const whole = (numerator: number): RatioRational => ({numerator, denominator: 1});
const quarter = (base: number, amount: RatioRational): MultistepPercentRelation =>
    ({base: whole(base), factor: {numerator: 1, denominator: 4}, percent: whole(25), amount});

const markdownTax = {
    kind: 'linked-percent-adjustments',
    context: 'markdown-tax',
    first: {rate: quarter(100, whole(25)), operation: 'decrease', result: whole(75)},
    second: {rate: quarter(75, {numerator: 75, denominator: 4}), operation: 'increase', result: {numerator: 375, denominator: 4}}
} as const satisfies MultistepPercentProblem;
const markupDiscount = {
    kind: 'linked-percent-adjustments',
    context: 'markup-discount',
    first: {rate: quarter(80, whole(20)), operation: 'increase', result: whole(100)},
    second: {rate: quarter(100, whole(25)), operation: 'decrease', result: whole(75)}
} as const satisfies MultistepPercentProblem;
const gratuityFee = {
    kind: 'linked-percent-adjustments',
    context: 'gratuity-fee',
    first: markupDiscount.first,
    second: {rate: quarter(100, whole(25)), operation: 'increase', result: whole(125)}
} as const satisfies MultistepPercentProblem;
const commissionFee = {
    kind: 'linked-percent-adjustments',
    context: 'commission-fee',
    first: {rate: quarter(400, whole(100)), operation: 'retain', result: whole(100)},
    second: markupDiscount.second
} as const satisfies MultistepPercentProblem;
const simpleInterest = {
    kind: 'simple-interest', annual: quarter(20, whole(5)), years: 3, totalInterest: whole(15), finalBalance: whole(35)
} as const satisfies MultistepPercentProblem;
const change = {
    kind: 'percent-change', rate: quarter(20, whole(5)), observed: whole(25), comparison: 'above', unit: 'dollars'
} as const satisfies MultistepPercentProblem;
const error = {
    kind: 'percent-error',
    rate: {base: whole(4), factor: {numerator: 1, denominator: 40}, percent: {numerator: 5, denominator: 2},
        amount: {numerator: 1, denominator: 10}},
    observed: {numerator: 39, denominator: 10}, comparison: 'below', unit: 'meters'
} as const satisfies MultistepPercentProblem;

describe('multistep percent evidence', () => {
    it.each([markdownTax, markupDiscount, gratuityFee, commissionFee, simpleInterest, change, error])(
        'accepts exact linked results for $kind', evidence => {
            expect(isMultistepPercentProblem(evidence)).toBe(true);
        }
    );

    it('requires the approved operations and the same balance across two steps', () => {
        expect(isMultistepPercentProblem({...markdownTax, context: 'markup-discount'})).toBe(false);
        expect(isMultistepPercentProblem({...markupDiscount, second: {...markupDiscount.second, operation: 'increase'}})).toBe(false);
        expect(isMultistepPercentProblem({...commissionFee,
            second: {rate: quarter(80, whole(20)), operation: 'decrease', result: whole(60)}})).toBe(false);
        expect(isMultistepPercentProblem({...gratuityFee, first: {...gratuityFee.first, result: whole(80)}})).toBe(false);
        expect(isMultistepPercentProblem({...commissionFee, first: {...commissionFee.first, result: whole(400)}})).toBe(false);
    });

    it('rejects compensated rates or amounts, even when the remaining calculation agrees', () => {
        expect(isMultistepPercentProblem({...change, rate: {...change.rate, percent: whole(20)}})).toBe(false);
        expect(isMultistepPercentProblem({...change, rate: {...change.rate, factor: {numerator: 2, denominator: 8}}})).toBe(false);
        expect(isMultistepPercentProblem({...simpleInterest, annual: {...simpleInterest.annual, amount: whole(4)},
            totalInterest: whole(12), finalBalance: whole(32)})).toBe(false);
    });

    it('uses the original principal, a whole number of periods, and the final balance including principal', () => {
        expect(isMultistepPercentProblem({...simpleInterest, totalInterest: whole(16), finalBalance: whole(36)})).toBe(false);
        expect(isMultistepPercentProblem({...simpleInterest, finalBalance: whole(15)})).toBe(false);
        expect(isMultistepPercentProblem({...simpleInterest, years: 1, totalInterest: whole(5), finalBalance: whole(25)})).toBe(false);
        expect(isMultistepPercentProblem({...simpleInterest, years: 3.5})).toBe(false);
    });

    it('uses the absolute discrepancy with the correct reference and comparison direction', () => {
        expect(isMultistepPercentProblem({...error, observed: {numerator: 41, denominator: 10}, comparison: 'above'})).toBe(true);
        expect(isMultistepPercentProblem({...change, observed: whole(15), comparison: 'below'})).toBe(true);
        expect(isMultistepPercentProblem({...error, comparison: 'above'})).toBe(false);
        expect(isMultistepPercentProblem({...error, rate: {...error.rate, base: error.observed}})).toBe(false);
        expect(isMultistepPercentProblem({...error, observed: error.rate.base})).toBe(false);
        expect(isMultistepPercentProblem({...error, observed: {numerator: 19, denominator: 5}})).toBe(false);
        expect(isMultistepPercentProblem({...error, unit: 'seconds'})).toBe(false);
    });

    it('rejects malformed or nonpositive witnesses and calculations outside safe rational arithmetic', () => {
        expect(isMultistepPercentProblem(null)).toBe(false);
        expect(isMultistepPercentProblem({kind: 'percent-change', rate: null})).toBe(false);
        expect(isMultistepPercentProblem({...error, observed: whole(0)})).toBe(false);
        expect(isMultistepPercentProblem({...error, rate: {...error.rate, factor: {numerator: -1, denominator: 40}}})).toBe(false);
        expect(isMultistepPercentProblem({...error, rate: {...error.rate, base: {numerator: 1, denominator: 0}}})).toBe(false);
        expect(isMultistepPercentProblem({...simpleInterest, years: Number.MAX_SAFE_INTEGER})).toBe(false);
    });
});
