import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

export type ContextualFunctionGraphProblem = Readonly<{
    feature: 'zero' | 'initial' | 'monotonicity' | 'sign' | 'extremum' | 'symmetry' | 'end' | 'period';
    points: readonly FunctionPoint[];
    repeats: boolean;
    start: number;
    cutoff: number;
    rise: number;
    level: number;
    closesAt: number;
}>;
