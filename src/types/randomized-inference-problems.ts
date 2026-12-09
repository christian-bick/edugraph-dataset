/** All estimates, errors and interval endpoints share denominator sampleSize. */
export type SamplingErrorProblem = Readonly<{
    kind: 'sampling-error-simulations';
    statistic: 'mean' | 'proportion';
    sampleSize: number;
    outcomes: readonly [number, number];
    highProbability: number;
    parameter: number;
    surveyEstimate: number;
    simulatedEstimates: readonly number[];
    estimateCounts: readonly Readonly<{estimate: number; count: number}>[];
    errorCounts: readonly Readonly<{error: number; count: number}>[];
    coveragePercent: number;
    requiredCount: number;
    radius: number;
    belowRadius: number;
    covered: number;
    interval: readonly [number, number];
    precisionClaim: 'model-coverage' | 'guaranteed';
}>;
/** Values of the oriented A-minus-B contrast have denominator groupSize. */
export type RandomizedTreatmentProblem = Readonly<{
    kind: 'randomized-treatment-outcomes';
    statistic: 'mean' | 'proportion';
    groupSize: number;
    outcomes: readonly number[];
    assignedA: readonly number[];
    groups: readonly [readonly number[], readonly number[]];
    groupSums: readonly [number, number];
    difference: number;
    allocations: readonly (readonly number[])[];
    differences: readonly number[];
    reference: readonly Readonly<{difference: number; count: number}>[];
    tail: 'greater' | 'less' | 'two-sided';
    extreme: number;
    alphaPercent: number;
    significant: boolean;
}>;
