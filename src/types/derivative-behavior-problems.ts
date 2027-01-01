import type {PolynomialCoefficients} from './polynomial-operation-problems.ts';
import {expandPolynomialFactors} from './problem-guards/polynomial-forms.ts';
import {polynomialValue} from './problem-guards/polynomial-identity.ts';
import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';

export type DerivativeBehaviorTask = 'monotonicity' | 'local-extrema' | 'closed-extrema';
export type CriticalFactor = Readonly<{kind: 'linear'; root: number; multiplicity: 1 | 2}>;
export type DerivativeInterval = Readonly<{start: number | null; end: number | null; sign: -1 | 1}>;
export type DerivativeBehaviorPoint = Readonly<{input: number; output: number}>;
export type DerivativeBehaviorProblem = Readonly<{
    kind: 'derivative-sign-intervals';
    task: DerivativeBehaviorTask;
    coefficients: PolynomialCoefficients;
    derivative: Readonly<{scale: number; factors: readonly CriticalFactor[]; coefficients: PolynomialCoefficients}>;
    intervals: readonly DerivativeInterval[];
    monotonicRuns: readonly DerivativeInterval[];
    critical: readonly Readonly<DerivativeBehaviorPoint & {type: 'minimum' | 'maximum' | 'neither'}>[];
    closed: Readonly<{domain: readonly [number, number]; candidates: readonly DerivativeBehaviorPoint[];
        minimum: number; maximum: number; minimumInputs: readonly number[]; maximumInputs: readonly number[]}> | null;
}>;

export function derivativeBehavior(task: DerivativeBehaviorTask, scale: number, factors: readonly CriticalFactor[],
    constant: number, domain: readonly [number, number] | null): DerivativeBehaviorProblem {
    const derivative = expandPolynomialFactors(scale, factors);
    const coefficients: PolynomialCoefficients = [constant, ...derivative.map((coefficient, degree) => coefficient / (degree + 1))];
    const intervals: DerivativeInterval[] = Array.from({length: factors.length + 1}, (_, index) => {
        const negativeFactors = factors.slice(index).filter(factor => factor.multiplicity === 1).length;
        const sign = (scale < 0) === (negativeFactors % 2 === 0) ? -1 : 1;
        return {start: factors[index - 1]?.root ?? null, end: factors[index]?.root ?? null, sign};
    });
    const monotonicRuns: DerivativeInterval[] = [];
    for (const interval of intervals) {
        const last = monotonicRuns.at(-1);
        if (last?.sign === interval.sign) {
            monotonicRuns[monotonicRuns.length - 1] = {...last, end: interval.end};
        } else {
            monotonicRuns.push(interval);
        }
    }
    const point = (input: number) => ({input, output: Number(polynomialValue(coefficients, input))});
    const critical = factors.map(({root}, index) => {
        const left = intervals[index]!.sign;
        const right = intervals[index + 1]!.sign;
        const type = left === right ? 'neither' : left === 1 ? 'maximum' : 'minimum';
        return {...point(root), type} as const;
    });
    let closed: DerivativeBehaviorProblem['closed'] = null;
    if (domain) {
        const candidates = [point(domain[0]), ...critical.map(({input, output}) => ({input, output})), point(domain[1])];
        const minimum = Math.min(...candidates.map(candidate => candidate.output));
        const maximum = Math.max(...candidates.map(candidate => candidate.output));
        const attaining = (value: number) => candidates.filter(candidate => candidate.output === value).map(candidate => candidate.input);
        closed = {domain, candidates, minimum, maximum, minimumInputs: attaining(minimum), maximumInputs: attaining(maximum)};
    }
    return {kind: 'derivative-sign-intervals', task, coefficients, derivative: {scale, factors, coefficients: derivative},
        intervals, monotonicRuns, critical, closed};
}

function sameEvidence(expected: unknown, value: unknown): boolean {
    if (Object.is(expected, value)) return true;
    if (Array.isArray(expected)) return isDenseArray(value) && expected.length === value.length
        && expected.every((item, index) => sameEvidence(item, value[index]));
    return isRecord(expected) && isRecord(value) && Object.keys(expected).length === Object.keys(value).length
        && Object.keys(expected).every(key => Object.hasOwn(value, key) && sameEvidence(expected[key], value[key]));
}

const smallInteger = (value: unknown): value is number => isSafeInteger(value) && Math.abs(value) <= 8;

function isFactor(value: unknown): value is CriticalFactor {
    return isRecord(value) && value.kind === 'linear' && smallInteger(value.root)
        && (value.multiplicity === 1 || value.multiplicity === 2);
}

export function isDerivativeBehaviorProblem(value: unknown): value is DerivativeBehaviorProblem {
    if (!isRecord(value) || value.kind !== 'derivative-sign-intervals' || !isRecord(value.derivative)) return false;
    const {task, derivative: {scale, factors}, coefficients, closed} = value;
    if (task !== 'monotonicity' && task !== 'local-extrema' && task !== 'closed-extrema') return false;
    if (scale !== 12 && scale !== -12 || !isDenseArray(factors) || !factors.every(isFactor)
        || factors.some((factor, index) => index > 0 && factor.root <= factors[index - 1]!.root)
        || !isDenseArray(coefficients) || !smallInteger(coefficients[0])) return false;
    let domain: readonly [number, number] | null = null;
    if (task === 'closed-extrema') {
        if (factors.length !== 3 || factors.some(factor => factor.multiplicity !== 1)
            || !isRecord(closed) || !isDenseArray(closed.domain) || closed.domain.length !== 2) return false;
        const [start, end] = closed.domain;
        if (!smallInteger(start) || !smallInteger(end) || start >= factors[0]!.root || end <= factors[2]!.root) return false;
        domain = [start, end];
    } else if (closed !== null || factors.length !== 2 || factors[0]!.multiplicity === factors[1]!.multiplicity) {
        return false;
    }
    return sameEvidence(derivativeBehavior(task, scale, factors, coefficients[0], domain), value);
}
