export type ContextualFunctionWorkspaceProblem = Readonly<{
    kind: 'contextual-function-workspace';
    family: 'linear' | 'quadratic' | 'exponential';
    coefficient: number;
    other: number;
    maxInput: number;
    requestedInput: number;
}>;

export type UnshiftedSineModelProblem = Readonly<{
    kind: 'unshifted-sine-model';
    amplitude: number;
    period: number;
    phase: 'early-descent' | 'returning';
}>;
