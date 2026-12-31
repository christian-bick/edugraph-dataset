import type {WholeNumberInterval, WholeNumberIntervalProblem} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export const WHOLE_NUMBER_INTERVAL_MAXIMUM = 1_000_000;

function isWholeNumberInterval(value: unknown): value is WholeNumberInterval {
    if (!isRecord(value) || !isDenseArray(value.ticks)) return false;
    const {pointIndex, ticks} = value;
    if (ticks.length < 3 || ticks.length > 7 || !isSafeInteger(pointIndex)
        || pointIndex < 2 || pointIndex >= ticks.length || !ticks.every(isSafeInteger)) return false;

    const first = ticks[0]!;
    const step = ticks[1]! - first;
    return first > 0 && step > 0 && ticks.at(-1)! <= WHOLE_NUMBER_INTERVAL_MAXIMUM
        && ticks.every((tick, index) => tick === first + step * index);
}

export function isWholeNumberIntervalProblem(value: unknown): value is WholeNumberIntervalProblem {
    if (!isRecord(value) || value.kind !== 'whole-number-interval'
        || !isDenseArray(value.intervals) || value.intervals.length !== 2) return false;
    const [interior, endpoint] = value.intervals;
    return isWholeNumberInterval(interior) && isWholeNumberInterval(endpoint)
        && interior.pointIndex < interior.ticks.length - 1
        && endpoint.pointIndex === endpoint.ticks.length - 1
        && endpoint.ticks[endpoint.pointIndex] === WHOLE_NUMBER_INTERVAL_MAXIMUM;
}
