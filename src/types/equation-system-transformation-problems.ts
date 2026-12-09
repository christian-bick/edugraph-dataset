/** Represents a residual `ax + by + c` in the equation `ax + by + c = 0`. */
export type LinearEquationResidual = readonly [a: number, b: number, c: number];

/** Replacement keeps the first equation and adds its stated multiple to the second. */
export type EquationSystemTransformationProblem = Readonly<{
    retained: LinearEquationResidual;
    original: LinearEquationResidual;
    multiplier: number;
    replacement: LinearEquationResidual;
}>;
