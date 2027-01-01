import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

export type FunctionPairFamily = 'linear' | 'quadratic' | 'touching-quadratic' | 'rational' | 'absolute' | 'exponential' | 'logarithmic';
export type FunctionComparison = Readonly<{x: number; f: number | null; g: number}>;
export type FunctionIntersectionRoot = Readonly<{
    point: FunctionPoint;
    roundedX: string;
    manner: 'crossing' | 'touching';
    refinements: readonly (readonly [FunctionComparison, FunctionComparison])[];
}>;

/** Each function family supplies the shared domain, breaks, both graphs and numerical work.
 * Exact half-grid profiles also expose attainable roots for the trial and graph tasks. */
export type FunctionIntersectionProblem = Readonly<{
    kind: 'function-intersections';
    family: FunctionPairFamily;
    horizontalShift: number;
    verticalShift: number;
    level: number;
    /** In the exact quadratic profile, this linear term is added to both sides. */
    quadraticLinearSlope?: number;
    domain: Readonly<{lower: number; upper: number; lowerOpen: boolean; excluded: readonly number[]}>;
    extent: number;
    precision: 1;
    curves: Readonly<{f: readonly (readonly FunctionPoint[])[]; g: readonly (readonly FunctionPoint[])[]}>;
    table: readonly FunctionComparison[];
    roots: readonly FunctionIntersectionRoot[];
}>;
