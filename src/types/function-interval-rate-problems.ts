export type FunctionIntervalRateProblem = Readonly<{
    firstInput: number;
    lastInput: number;
    vertexInput: number;
    vertexOutput: number;
    factor: number;
    linearSlope: number | null;
    table: readonly Readonly<{x: number; y: number}>[];
    rate: number;
    estimateTolerance: number;
    context?: 'heated-surface';
}>;
