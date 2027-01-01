export type NonlinearContextRuleProblem =
    | Readonly<{kind: 'nonlinear-context-rule'; family: 'quadratic'; peak: number; peakAt: number; decrease: number}>
    | Readonly<{kind: 'nonlinear-context-rule'; family: 'exponential'; initial: number; factor: number; limit: number}>
    | Readonly<{kind: 'nonlinear-context-rule'; family: 'inverse'; product: number; pairs: readonly [number, number]}>;
