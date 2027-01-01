import type {SignedRational} from './problems.ts';

export type LinearEquationSide = Readonly<{slope: number; intercept: number}>;

/** The available workspace fixes the candidate inputs and graph resolution. */
export type EquationMethodConstraintsProblem = Readonly<{
    kind: 'equation-method-constraints';
    sides: readonly [LinearEquationSide, LinearEquationSide];
    trials: readonly [number, number, number];
    graphStep: 0.5;
    exactRoot: SignedRational;
}>;
