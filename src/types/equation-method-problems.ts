import type {FunctionComparison} from './function-intersection-problems.ts';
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

export type PolynomialSide = Readonly<{square: number; slope: number; intercept: number}>;

/** Comparison evidence fixes both available trials and the graph-paper resolution. */
export type QuadraticEquationMethodConstraintsProblem = Readonly<{
    kind: 'quadratic-equation-method-constraints';
    sides: readonly [PolynomialSide, PolynomialSide];
    center: number;
    level: number;
    trialRows: readonly FunctionComparison[];
    graphStep: 0.5;
    roots: Readonly<{kind: 'integer-pair'; inputs: readonly [number, number]}>
        | Readonly<{kind: 'irrational-pair'; graphIntervals: readonly [readonly [number, number], readonly [number, number]]}>;
}>;
