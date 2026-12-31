import type {MeasuredQuantitySetProblem, MeasuredQuantityUnit} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export const measuredQuantityUnits = [
    'euro', 'metre', 'minute', 'kilogram', 'square-metre', 'cubic-metre'
] as const satisfies readonly MeasuredQuantityUnit[];

const units: ReadonlySet<unknown> = new Set(measuredQuantityUnits);
const isPositiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;

export function isMeasuredQuantitySetProblem(value: unknown): value is MeasuredQuantitySetProblem {
    if (!isRecord(value) || value.kind !== 'measured-quantity-set' || !units.has(value.unit)
        || !isDenseArray(value.values) || value.values.length !== 4 || !value.values.every(isPositiveInteger)) return false;

    const [first, second, third, fourth] = value.values;
    return new Set([first, third, fourth]).size === 3 && second !== third && second !== fourth;
}
