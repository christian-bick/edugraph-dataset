import type {PairedIntervalRatesProblem} from '../paired-interval-rates.ts';
import {isRecord} from './values.ts';

function bounded(value: unknown, min: number, max: number): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

export function isPairedIntervalRatesProblem(value: unknown): value is PairedIntervalRatesProblem {
    if (!isRecord(value) || value.kind !== 'paired-interval-rates' || !Array.isArray(value.inputs) || value.inputs.length !== 3 ||
        !bounded(value.inputs[0], 1, 3) || !bounded(value.inputs[1], 2, 5) || !bounded(value.inputs[2], 3, 7) ||
        !isRecord(value.linear) || value.linear.family !== 'affine' || !isRecord(value.nonlinear)) return false;
    const [start, middle, end] = value.inputs;
    const step = middle - start;
    if ((step !== 1 && step !== 2) || end - middle !== step) return false;
    const {linear, nonlinear} = value;
    if (nonlinear.family === 'quadratic') {
        return bounded(nonlinear.factor, 1, 2) && bounded(linear.slope, 2, 6) && bounded(linear.intercept, 2, 8);
    }
    const {factor} = nonlinear;
    return nonlinear.family === 'inverse' && bounded(factor, 3, 210) &&
        value.inputs.every(x => factor % x === 0) && bounded(linear.slope, -4, -2) &&
        bounded(linear.intercept, 28, 48) && linear.intercept + linear.slope * end > 0;
}
