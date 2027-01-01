import type {ChartSourceRangeProblem, ChartSourceRow} from '../chart-source-range.ts';
import {isDenseArray, isRecord, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

const isSourceRow = (value: unknown): value is ChartSourceRow => isRecord(value)
    && isTrimmedNonemptyString(value.label) && isSafeInteger(value.value) && value.value > 0 && value.value <= 100;

export function isChartSourceRange(value: unknown): value is ChartSourceRangeProblem {
    if (!isRecord(value) || value.kind !== 'chart-source-range' || !isTrimmedNonemptyString(value.topic)
        || !isTrimmedNonemptyString(value.labelHeading) || !isTrimmedNonemptyString(value.valueHeading)) return false;
    const {source, rows} = value;
    return (source === 'observations' || source === 'categories' || source === 'series') && isDenseArray(rows)
        && rows.length === (source === 'categories' ? 4 : source === 'series' ? 6 : 8) && rows.every(isSourceRow)
        && new Set(rows.map(({label}) => label)).size === rows.length;
}
