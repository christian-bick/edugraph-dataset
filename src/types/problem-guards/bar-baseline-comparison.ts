import type {QuantitativeDisplayProblem} from '../quantitative-display-problems.ts';
import {isRecord, isSafeInteger} from './values.ts';

export type BarBaselineComparison = QuantitativeDisplayProblem & Readonly<{
    display: 'bar-graph';
    feature: 'reference';
    reference: 0;
    truncatedReference: number;
}>;

export function isBarBaselineComparison(value: unknown): value is BarBaselineComparison {
    if (!isRecord(value) || value.display !== 'bar-graph' || value.feature !== 'reference' || value.reference !== 0
        || typeof value.quantity !== 'string' || !value.quantity.trim() || typeof value.unit !== 'string' || !value.unit.trim()
        || !isSafeInteger(value.increment) || value.increment < 1 || !isSafeInteger(value.alternateIncrement) || value.alternateIncrement < 1
        || !isSafeInteger(value.intervals) || value.intervals < 2 || value.intervals > 16
        || !isSafeInteger(value.truncatedReference) || value.truncatedReference < 1
        || value.truncatedReference % value.increment !== 0
        || !Array.isArray(value.data) || value.data.length !== 3
        || !Array.isArray(value.incrementChoices) || !value.incrementChoices.every(isSafeInteger)
        || !Array.isArray(value.referenceChoices) || !value.referenceChoices.every(isSafeInteger)) return false;

    const top = value.increment * value.intervals;
    const start = value.truncatedReference;
    if (!Number.isSafeInteger(top) || top - start < value.increment * 2) return false;
    const rows = value.data.filter(point => isRecord(point) && typeof point.name === 'string' && point.name.trim()
        && isSafeInteger(point.value) && point.value > start && point.value < top);
    return rows.length === 3 && new Set(rows.map(point => point.name)).size === 3
        && new Set(rows.map(point => point.value)).size === 3;
}
