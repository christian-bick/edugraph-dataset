export type SourceChartType = 'bar' | 'pie' | 'line' | 'histogram' | 'box';
export type ChartSourceRow = Readonly<{label: string; value: number}>;
export type ChartSourceRangeProblem = Readonly<{
    kind: 'chart-source-range';
    source: 'observations' | 'categories' | 'series';
    topic: string;
    labelHeading: string;
    valueHeading: string;
    rows: readonly ChartSourceRow[];
}>;
