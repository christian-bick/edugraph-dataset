import type {FunctionInputInterval, FunctionInputSet} from '../../../types/combined-function-problems.ts';
import {compareSignedRationals as compare} from '../../../types/problem-guards/signed-rational.ts';
import type {AlgebraicDomainBound, SignedRational} from '../../../types/problems.ts';
import {divideAffineScalars, subtractAffineScalars} from '../algebra-affine-helpers.ts';

const endpoint = (left: AlgebraicDomainBound, right: AlgebraicDomainBound, lower: boolean) => {
    const order = compare(left.value, right.value);
    if (order === 0) return {value: left.value, inclusive: left.inclusive && right.inclusive};
    return (lower ? order > 0 : order < 0) ? left : right;
};

/** Intersect two bounded real intervals, retaining holes from either source and any zero divisor. */
export function intersect(first: FunctionInputInterval, second: FunctionInputInterval, zero: SignedRational | null): FunctionInputSet {
    const holes = [...first.excluded, ...second.excluded, ...(zero ? [zero] : [])].sort(compare);
    const withoutHole = (bound: AlgebraicDomainBound) => ({...bound,
        inclusive: bound.inclusive && !holes.some(h => compare(h, bound.value) === 0)});
    const lower = withoutHole(endpoint(first.lower, second.lower, true));
    const upper = withoutHole(endpoint(first.upper, second.upper, false));
    const order = compare(lower.value, upper.value);
    if (order > 0 || (order === 0 && (!lower.inclusive || !upper.inclusive))) return {kind: 'empty'};
    const excluded = holes.filter((h, i) => compare(h, lower.value) > 0 && compare(h, upper.value) < 0
        && (i === 0 || compare(h, holes[i - 1]!) !== 0));
    return {kind: 'interval', lower, upper, excluded};
}

/** For g(x) = ax + b and nonzero a, pull every outer bound and hole back by (u − b)/a. */
export function preimage(outer: FunctionInputInterval, a: SignedRational, b: SignedRational): FunctionInputInterval {
    const invert = (u: SignedRational) => divideAffineScalars(subtractAffineScalars(u, b), a);
    const transform = (bound: AlgebraicDomainBound) => ({value: invert(bound.value), inclusive: bound.inclusive});
    const [lower, upper] = a.numerator > 0 ? [outer.lower, outer.upper] : [outer.upper, outer.lower];
    return {kind: 'interval', lower: transform(lower), upper: transform(upper), excluded: outer.excluded.map(invert).sort(compare)};
}
