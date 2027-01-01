import type {DatedObservationsProblem} from '../dated-observations.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export function isDatedObservations(value: unknown): value is DatedObservationsProblem {
    if (!isRecord(value) || value.kind !== 'dated-observations') return false;
    const {measure, firstDay, values, intervalStart, intervalEnd} = value;
    return (measure === 'temperature' || measure === 'water-depth' || measure === 'distance')
        && isSafeInteger(firstDay) && firstDay >= 1 && firstDay <= 24
        && isDenseArray(values) && values.length === 6
        && values.every(value => isSafeInteger(value) && value >= 1 && value <= 30)
        && (intervalStart === 0 || intervalStart === 1 || intervalStart === 2)
        && (intervalEnd === 3 || intervalEnd === 4 || intervalEnd === 5);
}
