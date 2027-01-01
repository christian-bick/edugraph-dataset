import type {ChartSourceRangeProblem, ChartSourceRow, SourceChartType} from '../../../../types/chart-source-range.ts';
import {num, summarize} from '../../../../types/problem-guards/numerical-data-core.ts';

export const chartNames: Record<SourceChartType, string> = {
    bar: 'Bar chart of counts', pie: 'Sector chart of shares', line: 'Time-series line chart',
    histogram: 'Histogram', box: 'Box plot'
};

export type SourceSelection = Readonly<{first: number; last: number; labels: boolean; rows: readonly ChartSourceRow[]}>;

/** Spreadsheet range bounds include the optional header row. The chart receives data rows only. */
export function readSelection(input: string, rows: readonly ChartSourceRow[]): SourceSelection | undefined {
    const [, column, start, end] = input.toUpperCase().replace(/\s+/g, '').match(/^([AB])([1-9]):B([2-9])$/) ?? [];
    if (!start || !end || Number(start) > Number(end) || Number(end) > rows.length + 1) return undefined;
    const first = Number(start);
    const last = Number(end);
    return {first, last, labels: column === 'A', rows: rows.slice(Math.max(first - 2, 0), last - 1)};
}

export function rangeFor(source: ChartSourceRangeProblem['source'], length: number): string {
    return source === 'observations' ? `B2:B${length + 1}` : `A1:B${length + 1}`;
}

export function counts(rows: readonly ChartSourceRow[]): ChartSourceRow[] {
    const tally = new Map<number, number>();
    for (const {value} of rows) tally.set(value, (tally.get(value) ?? 0) + 1);
    return [...tally.entries()].sort(([a], [b]) => a - b).map(([label, value]) => ({label: String(label), value}));
}

export function bins(rows: readonly ChartSourceRow[], width: number) {
    const first = width * Math.floor(Math.min(...rows.map(({value}) => value)) / width);
    const last = width * Math.floor(Math.max(...rows.map(({value}) => value)) / width);
    return Array.from({length: (last - first) / width + 1}, (_, index) => {
        const low = first + width * index;
        const high = low + width;
        return {low, high, value: rows.filter(({value}) => low <= value && value < high).length};
    });
}

export function boxPoints(rows: readonly ChartSourceRow[]) {
    const summary = summarize(rows.map(({value}, index) => ({id: String(index), unitId: 'item', occasionId: 'record', value: num(value)})));
    const values = [summary.minimum, summary.quartiles.q1, summary.median.value, summary.quartiles.q3, summary.maximum];
    return values.map(({numerator, denominator}) => numerator / denominator) as [number, number, number, number, number];
}

export function chartAllowed(selection: SourceSelection, type: SourceChartType): boolean {
    if (type === 'box') return selection.rows.length >= 4;
    if (type === 'line' || type === 'pie') return selection.labels && selection.rows.length >= 2;
    return selection.rows.length >= 1;
}

export function interpretation(data: ChartSourceRangeProblem, type: SourceChartType, width: number): string {
    const {rows} = data;
    switch (type) {
        case 'bar': {
            const tally = counts(rows);
            const mostFrequent = tally.reduce((most, next) => most.value >= next.value ? most : next);
            return `The bar at ${mostFrequent.label} cm counts ${mostFrequent.value} matching height records in column B.`;
        }
        case 'pie': {
            const first = rows[0]!;
            const total = rows.reduce((sum, {value}) => sum + value, 0);
            return `${first.label} account for ${first.value} of the ${total} observations, so that sector represents ${first.value}/${total} of the whole circle.`;
        }
        case 'line': {
            const first = rows[0]!, last = rows.at(-1)!;
            return `The temperature rises from ${first.value} °C on ${first.label} to ${last.value} °C on ${last.label}, an overall change of ${last.value - first.value} °C.`;
        }
        case 'histogram': {
            const bin = bins(rows, width)[0]!;
            return `The first bin counts ${bin.value} heights from ${bin.low} cm up to but excluding ${bin.high} cm.`;
        }
        case 'box': {
            const [, q1, median, q3] = boxPoints(rows);
            return `The middle line is the median, ${median} cm. The box extends from the lower quartile ${q1} cm to the upper quartile ${q3} cm.`;
        }
    }
}
