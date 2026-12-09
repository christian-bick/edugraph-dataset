import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';
import type {FunctionFeatureRule} from './function-feature-graph-problems.ts';

export type ComparisonRule =
    | Extract<FunctionFeatureRule, {family: 'quadratic' | 'absolute' | 'linear'}>
    | {family: 'exponential'; base: 2 | 0.5; h: number; k: number}
    | {family: 'cubic'; roots: readonly [number, number, number]}
    | {family: 'reciprocal'; h: number; k: number; multiplier: number}
    | {family: 'cosine'; h: number; k: number; period: number; amplitude: number};
export type ComparisonProperty = 'maximum' | 'zeros' | 'monotonicity' | 'asymptotes' | 'period';
export type ComparisonStudy = Readonly<{
    rule: ComparisonRule;
    /** Maximum value, distinct-root count, direction (+1/-1), horizontal asymptote, or least period. */
    value: number;
    table: readonly Readonly<{x: number; y: number | null}>[];
    graph: Readonly<{
        window: readonly [number, number, number, number];
        curves: readonly (readonly FunctionPoint[])[];
        marks: readonly FunctionPoint[];
    }>;
}>;
export type FunctionFamilyComparisonProblem = Readonly<{
    kind: 'function-family-comparison-pairs';
    property: ComparisonProperty;
    studies: readonly [ComparisonStudy, ComparisonStudy];
}>;
