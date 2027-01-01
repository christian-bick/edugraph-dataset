import {affineCoefficientArithmetic} from './problem-guards/algebra-affine.ts';
import type {SignedRational} from './problems.ts';

export type IntervalRateRule =
    | Readonly<{family: 'affine'; slope: number; intercept: number}>
    | Readonly<{family: 'quadratic'; factor: number}>
    | Readonly<{family: 'inverse'; factor: number}>;

type ComparedModels<T> = Readonly<{linear: T; nonlinear: T}>;
type IntervalEvidence = Readonly<{change: SignedRational; rate: SignedRational}>;
type IntervalRateEvidence = Readonly<{
    outputs: readonly ComparedModels<SignedRational>[];
    intervals: readonly ComparedModels<IntervalEvidence>[];
}>;

export type PairedIntervalRatesProblem = Readonly<{
    kind: 'paired-interval-rates';
    linear: Extract<IntervalRateRule, {family: 'affine'}>;
    nonlinear: Exclude<IntervalRateRule, {family: 'affine'}>;
    inputs: readonly [start: number, middle: number, end: number];
    evidence: IntervalRateEvidence;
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

export function pairedIntervalRateEvidence({linear, nonlinear, inputs}: Pick<PairedIntervalRatesProblem, 'linear' | 'nonlinear' | 'inputs'>):
    IntervalRateEvidence {
    const [start, middle, end] = inputs;
    const evaluate = (rule: IntervalRateRule, left: number, right: number) => {
        const {difference, rate} = intervalRate(rule, left, right);
        return {change: difference.result, rate: rate.result};
    };
    return {
        outputs: inputs.map(x => ({linear: intervalRuleValue(linear, x), nonlinear: intervalRuleValue(nonlinear, x)})),
        intervals: ([[start, middle], [middle, end]] as const).map(([left, right]) =>
            ({linear: evaluate(linear, left, right), nonlinear: evaluate(nonlinear, left, right)}))
    };
}
