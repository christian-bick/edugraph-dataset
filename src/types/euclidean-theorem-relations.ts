import type {EuclideanProofObligation} from './euclidean-proof-problems.ts';
import type {PlaneCoordinatePair} from './geometry-problems.ts';

export type EuclideanTheoremKind = 'vertical-angles' | 'bisector-locus' | 'isosceles-base-angles'
    | 'triangle-midsegment' | 'median-concurrency' | 'opposite-sides' | 'opposite-angles' | 'diagonal-bisection' | 'rectangle-diagonals';
export type EuclideanGiven = 'distinct-intersecting-lines' | 'segment-and-midpoint' | 'point-is-midpoint' | 'point-off-midpoint' | 'on-bisector'
    | 'equal-distances' | 'isosceles-triangle' | 'two-side-midpoints' | 'three-side-midpoints' | 'parallelogram' | 'right-angles' | 'equal-diagonals';
export type EuclideanDeduction = 'common-supplement' | 'subtract-common-angle' | 'midpoint-case' | 'bisector-sas'
    | 'collinear-exception' | 'equidistance-sss' | 'equal-linear-pair' | 'median-sss' | 'corresponding-base-angles'
    | 'half-side-ratios' | 'included-angle-similarity' | 'corresponding-angle-parallelism' | 'corresponding-half-length'
    | 'alternate-angle-pairs' | 'shared-diagonal-asa' | 'both-side-pairs' | 'rectangle-sas' | 'diagonal-correspondence'
    | 'parallelogram-sss' | 'supplementary-right-angles' | 'centroid-candidate' | 'three-median-identities' | 'common-two-thirds'
    | 'adjacent-supplements' | 'opposite-angle-equalities' | 'diagonal-intersection-angles' | 'opposite-side-asa' | 'both-midpoints';

/** Points illustrate a configuration. The proof branches are universally quantified over the stated givens. */
export interface EuclideanTheoremRelationsProblem extends EuclideanProofObligation<EuclideanGiven, EuclideanTheoremKind, EuclideanDeduction> {
    kind: 'euclidean-theorem-relations';
    points: Readonly<Record<string, PlaneCoordinatePair>>;
}
