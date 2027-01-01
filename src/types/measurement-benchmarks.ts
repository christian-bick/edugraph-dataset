export type MeasurementBenchmarkRange = Readonly<{name: string; low: number; high: number}>;
export type MeasurementBenchmarkContext = 'stair-tower' | 'desk-row' | 'warm-ups' | 'group-reports'
    | 'school-supplies' | 'water-mass' | 'garden-water' | 'kitchen-water';
export type MeasurementBenchmarkProblem = Readonly<{
    unit: 'm' | 'min' | 'kg' | 'L';
    alternatives: readonly [MeasurementBenchmarkRange, MeasurementBenchmarkRange, MeasurementBenchmarkRange];
    representative: MeasurementBenchmarkRange;
    comparison: Readonly<{
        context: MeasurementBenchmarkContext; reference: MeasurementBenchmarkRange; factor: number;
        claimed: number; lower: number; upper: number;
    }>;
}>;
