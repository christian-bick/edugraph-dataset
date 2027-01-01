import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

export type LocusIntersectionRelation =
    | 'separate' | 'contained' | 'line-tangent' | 'external-tangent' | 'internal-tangent' | 'secant';

export type LocusRadiusCase = Readonly<{
    radius: number;
    relation: LocusIntersectionRelation;
    points: readonly [] | readonly [FunctionPoint] | readonly [FunctionPoint, FunctionPoint];
}>;

export type LocusConfiguration = Readonly<{arrangement: 'line-circle'; distance: number}>
    | Readonly<{arrangement: 'two-circles'; distance: number; fixedRadius: number}>;

/** The line is y = 0. For two circles the distinct centers are (0, 0) and (distance, 0). */
export type LocusIntersectionConstraintsProblem = LocusConfiguration & Readonly<{
    kind: 'locus-intersection-constraints';
    tangentRadii: readonly [number] | readonly [number, number];
    initialRadius: number;
    cases: readonly LocusRadiusCase[];
}>;
