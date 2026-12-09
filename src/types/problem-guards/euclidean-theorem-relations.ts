import type {EuclideanProofObligation} from '../euclidean-proof-problems.ts';
import type {EuclideanDeduction, EuclideanGiven, EuclideanTheoremKind, EuclideanTheoremRelationsProblem} from '../euclidean-theorem-relations.ts';
import type {PlaneCoordinatePair as Point} from '../geometry-problems.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

type Obligation = EuclideanProofObligation<EuclideanGiven, EuclideanTheoremKind, EuclideanDeduction>;
const branch = (assumptions: EuclideanGiven[], steps: EuclideanDeduction[]) => ({assumptions, steps});
const obligations: Record<EuclideanTheoremKind, Omit<Obligation, 'claim'>> = {
    'vertical-angles': {givens: ['distinct-intersecting-lines'],
        derivations: [branch([], ['common-supplement', 'subtract-common-angle'])]},
    'bisector-locus': {givens: ['segment-and-midpoint'], derivations: [
        branch(['point-is-midpoint'], ['midpoint-case']),
        branch(['point-off-midpoint', 'on-bisector'], ['bisector-sas']),
        branch(['point-off-midpoint', 'equal-distances'], ['collinear-exception', 'equidistance-sss', 'equal-linear-pair'])
    ]},
    'isosceles-base-angles': {givens: ['isosceles-triangle'], derivations: [branch([], ['median-sss', 'corresponding-base-angles'])]},
    'triangle-midsegment': {givens: ['two-side-midpoints'], derivations: [
        branch([], ['half-side-ratios', 'included-angle-similarity', 'corresponding-angle-parallelism', 'corresponding-half-length'])
    ]},
    'median-concurrency': {givens: ['three-side-midpoints'], derivations: [branch([], ['centroid-candidate', 'three-median-identities', 'common-two-thirds'])]},
    'opposite-sides': {givens: ['parallelogram'], derivations: [branch([], ['alternate-angle-pairs', 'shared-diagonal-asa', 'both-side-pairs'])]},
    'opposite-angles': {givens: ['parallelogram'], derivations: [branch([], ['adjacent-supplements', 'opposite-angle-equalities'])]},
    'diagonal-bisection': {givens: ['parallelogram'], derivations: [branch([], ['diagonal-intersection-angles', 'opposite-side-asa', 'both-midpoints'])]},
    'rectangle-diagonals': {givens: ['parallelogram'], derivations: [
        branch(['right-angles'], ['rectangle-sas', 'diagonal-correspondence']),
        branch(['equal-diagonals'], ['parallelogram-sss', 'supplementary-right-angles'])
    ]}
};
export const isEuclideanTheoremKind = (value: unknown): value is EuclideanTheoremKind =>
    typeof value === 'string' && Object.hasOwn(obligations, value);

const isPoint = (value: unknown): value is Point => isDenseArray(value) && value.length === 2 && value.every(isSafeInteger);
const delta = (a: Point, b: Point) => [BigInt(b[0]) - BigInt(a[0]), BigInt(b[1]) - BigInt(a[1])] as const;
const dot = (a: readonly [bigint, bigint], b: readonly [bigint, bigint]) => a[0] * b[0] + a[1] * b[1];
const cross = (a: readonly [bigint, bigint], b: readonly [bigint, bigint]) => a[0] * b[1] - a[1] * b[0];
const distanceSquared = (a: Point, b: Point) => dot(delta(a, b), delta(a, b));
const midpoint = (m: Point, a: Point, b: Point) => [0, 1].every(i => 2n * BigInt(m[i]!) === BigInt(a[i]!) + BigInt(b[i]!));
const oppositeRays = (o: Point, a: Point, b: Point) =>
    cross(delta(o, a), delta(o, b)) === 0n && dot(delta(o, a), delta(o, b)) < 0n;

const pointNames: Record<EuclideanTheoremKind, string> = {
    'vertical-angles': 'ABCDO', 'bisector-locus': 'ABMPQ', 'isosceles-base-angles': 'ABCM',
    'triangle-midsegment': 'ABCDE', 'median-concurrency': 'ABCDEFG', 'opposite-sides': 'ABCD', 'opposite-angles': 'ABCD',
    'diagonal-bisection': 'ABCDO', 'rectangle-diagonals': 'ABCD'
};
function validFigure(claim: EuclideanTheoremKind, value: unknown): value is EuclideanTheoremRelationsProblem['points'] {
    const names = pointNames[claim];
    if (!isRecord(value) || Object.keys(value).length !== names.length || ![...names].every(name => Object.hasOwn(value, name) && isPoint(value[name]))) return false;
    const points = value as Record<string, Point>;
    if (new Set(Object.values(points).map(p => p.join(','))).size !== Object.keys(points).length) return false;
    const a = points.A!, b = points.B!, c = points.C!, d = points.D!, m = points.M!;
    if (claim === 'vertical-angles') {
        const o = points.O!;
        return oppositeRays(o, a, b) && oppositeRays(o, c, d) && cross(delta(o, a), delta(o, c)) !== 0n;
    }
    if (claim === 'bisector-locus') {
        const p = points.P!, q = points.Q!;
        return midpoint(m, a, b) && oppositeRays(m, p, q) && dot(delta(a, b), delta(m, p)) === 0n;
    }
    if (cross(delta(a, b), delta(a, c)) === 0n) return false;
    if (claim === 'isosceles-base-angles') return distanceSquared(a, b) === distanceSquared(a, c) && midpoint(m, b, c);
    if (claim === 'triangle-midsegment') return midpoint(d, a, b) && midpoint(points.E!, a, c);
    if (claim === 'median-concurrency') return midpoint(d, b, c) && midpoint(points.E!, c, a) && midpoint(points.F!, a, b)
        && [0, 1].every(i => 3n * BigInt(points.G![i]!) === BigInt(a[i]!) + BigInt(b[i]!) + BigInt(c[i]!));
    if (claim === 'diagonal-bisection') return midpoint(points.O!, a, c) && midpoint(points.O!, b, d);
    return [0, 1].every(i => BigInt(a[i]!) + BigInt(c[i]!) === BigInt(b[i]!) + BigInt(d[i]!));
}
export function euclideanTheoremRelations(claim: EuclideanTheoremKind, points: EuclideanTheoremRelationsProblem['points']): EuclideanTheoremRelationsProblem {
    if (!isEuclideanTheoremKind(claim) || !validFigure(claim, points)) throw new RangeError('The figure must realize the geometric hypotheses.');
    return {kind: 'euclidean-theorem-relations', claim, points, ...structuredClone(obligations[claim])};
}
export function isEuclideanTheoremRelations(value: unknown): value is EuclideanTheoremRelationsProblem {
    return isRecord(value) && value.kind === 'euclidean-theorem-relations' && isEuclideanTheoremKind(value.claim)
        && validFigure(value.claim, value.points) && sameStatementEvidence(value.givens, obligations[value.claim].givens)
        && sameStatementEvidence(value.derivations, obligations[value.claim].derivations);
}
