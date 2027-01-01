export type ObservationSeries = readonly [number, number, number, number, number, number];
export type DatedObservationsProblem = Readonly<{
    kind: 'dated-observations';
    measure: 'temperature' | 'water-depth' | 'distance';
    firstDay: number;
    values: ObservationSeries;
    intervalStart: 0 | 1 | 2;
    intervalEnd: 3 | 4 | 5;
}>;
