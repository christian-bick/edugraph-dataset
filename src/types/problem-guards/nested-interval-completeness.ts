import type {NestedIntervalCompletenessProblem} from '../real-number-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export function isNestedIntervalCompletenessProblem(value: unknown): value is NestedIntervalCompletenessProblem {
    if (!isRecord(value) || value.kind !== 'real-nested-intervals' || value.sideLength !== 1 || value.radicand !== 2
        || !isDenseArray(value.intervals) || value.intervals.length < 4 || value.intervals.length > 6) return false;

    let previous: {lower: number; upper: number} | undefined;
    for (const [places, interval] of value.intervals.entries()) {
        if (!isRecord(interval)) return false;
        const {lower, upper, denominator} = interval;
        const scale = 10 ** places;
        if (interval.places !== places || denominator !== scale || !isSafeInteger(lower)
            || lower < scale || lower >= 2 * scale || upper !== lower + 1
            || lower * lower >= 2 * scale * scale || upper * upper <= 2 * scale * scale) return false;
        if (previous && (lower < previous.lower * 10 || upper > previous.upper * 10)) return false;
        previous = {lower, upper};
    }
    return true;
}
