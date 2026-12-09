import type {QuadraticEquationProblem} from './quadratic-equation-problems.ts';

export type ContextualQuadraticFormProblem = Pick<QuadraticEquationProblem, 'a' | 'b' | 'c' | 'square' | 'roots'> & Readonly<{
    task: 'zeros' | 'vertex';
    negativeRoot: number;
    landingTime: number;
    pairedTimes: readonly [number, number];
}>;
