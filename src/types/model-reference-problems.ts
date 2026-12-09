/** Exact entries count equally likely elementary outcome strings; simulation entries count independent protocol repetitions. */
export type ModelReferenceProblem = Readonly<{
    kind: 'model-reference-outcomes';
    device: 'coin' | 'spinner';
    successParts: number;
    totalParts: number;
    sampleSize: number;
    observed: readonly boolean[];
    observedCount: number;
    tail: 'upper' | 'lower' | 'two-sided';
    expectedCount: number;
    extremeCounts: readonly number[];
    exact: readonly number[];
    exactTotal: number;
    exactExtreme: number;
    simulation: readonly number[];
    replicates: readonly number[];
    simulationExtreme: number;
    thresholdPercent: number;
}>;
