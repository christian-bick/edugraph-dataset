import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';

export type FunctionLocalRateTask = 'tangent' | 'instantaneous' | 'instantaneous-meaning'
    | 'rate-rule' | 'rate-behavior' | 'linearization';
export type LocalRateContext = 'cart' | 'temperature';
type Quadratic = readonly [constant: number, linear: number, quadratic: number];
type RatePoint = Readonly<{x: number; y: number}>;
type ApproximationWitness = Readonly<{h: number; linearValue: number; actualValue: number}>;

export type FunctionLocalRateProblem = Readonly<{
    kind: 'function-local-rates';
    task: FunctionLocalRateTask;
    context: LocalRateContext;
    coefficients: Quadratic;
    interval: readonly [number, number];
    at: number;
    valueAt: number;
    derivative: Readonly<{constant: number; slope: number; atInput: number; zero: number; endpoints: readonly [number, number]}>;
    tangentPoints?: readonly [RatePoint, RatePoint];
    approximations?: readonly [ApproximationWitness, ApproximationWitness];
}>;

export function quadraticLocalValue([constant, linear, quadratic]: Quadratic, input: number) {
    return (quadratic * input + linear) * input + constant || 0;
}

export function functionLocalRate(task: FunctionLocalRateTask, context: LocalRateContext, coefficients: Quadratic,
    interval: readonly [number, number], at: number): FunctionLocalRateProblem {
    const [, constant, quadratic] = coefficients;
    const slope = 2 * quadratic;
    const atInput = slope * at + constant || 0;
    const valueAt = quadraticLocalValue(coefficients, at);
    const [start, end] = interval;
    const point = (x: number) => ({x, y: valueAt + atInput * (x - at)});
    const approximation = (h: number) => ({h, linearValue: point(at + h).y, actualValue: quadraticLocalValue(coefficients, at + h)});
    return {kind: 'function-local-rates', task, context, coefficients, interval, at, valueAt,
        derivative: {constant, slope, atInput, zero: -constant / slope, endpoints: [slope * start + constant, slope * end + constant]},
        ...(task === 'tangent' ? {tangentPoints: [point(at - 1), point(at + 1)] as const} : {}),
        ...(task === 'linearization' ? {approximations: [approximation(0.25), approximation(2)] as const} : {})};
}

export const isFunctionLocalRateTask = (task: unknown): task is FunctionLocalRateTask =>
    task === 'tangent' || task === 'instantaneous' || task === 'instantaneous-meaning'
    || task === 'rate-rule' || task === 'rate-behavior' || task === 'linearization';

export function isFunctionLocalRateProblem(data: unknown): data is FunctionLocalRateProblem {
    if (!isRecord(data) || data.kind !== 'function-local-rates') return false;
    const {task, context, coefficients, interval, at, derivative} = data;
    if (!isFunctionLocalRateTask(task) || (context !== 'cart' && context !== 'temperature')
        || !isDenseArray(coefficients) || coefficients.length !== 3 || !coefficients.every((coefficient): coefficient is number =>
            isSafeInteger(coefficient) && Math.abs(coefficient) <= 100) || coefficients[2] === 0
        || !isDenseArray(interval) || interval.length !== 2 || !interval.every((x): x is number => isSafeInteger(x) && x >= 0 && x <= 10)
        || !isSafeInteger(at) || !isRecord(derivative)) return false;
    const start = interval[0]!, end = interval[1]!;
    if (at <= start || at >= end || task === 'linearization' && at + 2 > end) return false;
    const expected = functionLocalRate(task, context, [coefficients[0]!, coefficients[1]!, coefficients[2]!], [start, end], at);
    const zero = expected.derivative.zero;
    if (zero <= start || zero >= end || data.valueAt !== expected.valueAt || derivative.zero !== zero
        || derivative.constant !== expected.derivative.constant || derivative.slope !== expected.derivative.slope
        || derivative.atInput !== expected.derivative.atInput || !isDenseArray(derivative.endpoints)
        || derivative.endpoints.length !== 2 || !expected.derivative.endpoints.every((value, index) =>
            (derivative.endpoints as unknown[])[index] === value)) return false;
    const {tangentPoints, approximations} = data;
    if (expected.tangentPoints) {
        return isDenseArray(tangentPoints) && tangentPoints.length === 2 && approximations === undefined
            && expected.tangentPoints.every(({x, y}, index) => {
                const point = tangentPoints[index];
                return isRecord(point) && point.x === x && point.y === y;
            });
    }
    if (expected.approximations) {
        return isDenseArray(approximations) && approximations.length === 2 && tangentPoints === undefined
            && expected.approximations.every(({h, linearValue, actualValue}, index) => {
                const witness = approximations[index];
                return isRecord(witness) && witness.h === h && witness.linearValue === linearValue && witness.actualValue === actualValue;
            });
    }
    return tangentPoints === undefined && approximations === undefined;
}
