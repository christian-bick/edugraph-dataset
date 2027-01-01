export type MeasurementBenchmarkRange = Readonly<{name: string; low: number; high: number}>;
export type MeasurementBenchmarkProblem = Readonly<{
    unit: 'm' | 'min' | 'kg' | 'L';
    alternatives: readonly [MeasurementBenchmarkRange, MeasurementBenchmarkRange, MeasurementBenchmarkRange];
    representative: MeasurementBenchmarkRange;
    comparison: Readonly<{
        description: string; reference: MeasurementBenchmarkRange; factor: number;
        claimed: number; lower: number; upper: number;
    }>;
}>;
