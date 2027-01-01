import {affineCoefficientArithmetic} from './problem-guards/algebra-affine.ts';
import type {SignedRational} from './problems.ts';

export type IntervalRateRule =
    | Readonly<{family: 'affine'; slope: number; intercept: number}>
    | Readonly<{family: 'quadratic'; factor: number}>
    | Readonly<{family: 'inverse'; factor: number}>;

export type PairedIntervalRatesProblem = Readonly<{
    kind: 'paired-interval-rates';
    linear: Extract<IntervalRateRule, {family: 'affine'}>;
    nonlinear: Exclude<IntervalRateRule, {family: 'affine'}>;
    inputs: readonly [start: number, middle: number, end: number];
}>;

const whole = (numerator: number): SignedRational => ({numerator, denominator: 1});

export function intervalRuleNumber(rule: IntervalRateRule, x: number): number {
    switch (rule.family) {
        case 'affine': return rule.slope * x + rule.intercept;
        case 'quadratic': return rule.factor * x ** 2;
        case 'inverse': return rule.factor / x;
    }
}

/** Tabulation inputs are positive integers; inverse outputs and rate calculations stay exact. */
export function intervalRuleValue(rule: IntervalRateRule, x: number): SignedRational {
    return rule.family === 'inverse'
        ? affineCoefficientArithmetic('division', whole(rule.factor), whole(x)).result
        : whole(intervalRuleNumber(rule, x));
}

export function intervalRate(rule: IntervalRateRule, start: number, end: number) {
    const difference = affineCoefficientArithmetic('subtraction', intervalRuleValue(rule, end), intervalRuleValue(rule, start));
    return {difference, rate: affineCoefficientArithmetic('division', difference.result, whole(end - start))};
}
