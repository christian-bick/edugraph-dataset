import type {GeneralQuadraticCertificate, QuadraticEquationProblem, QuadraticRoots} from '../quadratic-equation-problems.ts';
import type {SignedRational} from '../problems.ts';
import {rationalDivisor} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

function safe(value: bigint): number {
    const n = Number(value);
    if (!isSafeInteger(n)) throw new RangeError('Quadratic certificate exceeds the exact integer range.');
    return n;
}

function fraction(n: bigint, d: bigint): SignedRational {
    const gcd = rationalDivisor(n, d < 0n ? -d : d);
    return {numerator: safe((d < 0n ? -n : n) / gcd), denominator: safe((d < 0n ? -d : d) / gcd)};
}

/** Split a nonzero discriminant magnitude into an outside factor and square-free remainder. */
function radicalParts(value: number) {
    let remaining = value, outside = 1;
    for (let divisor = 2; divisor * divisor <= remaining; divisor++) {
        const square = divisor * divisor;
        while (remaining % square === 0) {
            remaining /= square;
            outside *= divisor;
        }
    }
    return {outside, radicand: remaining};
}

export function quadraticSpecialization(a: number, b: number, c: number) {
    if (![a, b, c].every(isSafeInteger) || a === 0) throw new RangeError('Expected integer coefficients with nonzero leading term.');
    const A = BigInt(a), B = BigInt(b), C = BigInt(c);
    const D = B * B - 4n * A * C;
    const discriminant = safe(D);
    const h = fraction(-B, 2n * A);
    const square = {h, k: fraction(-D, 4n * A), q: fraction(D, 4n * A * A),
        normalizedLinear: fraction(B, A), normalizedConstant: fraction(C, A), addedSquare: fraction(B * B, 4n * A * A)};
    let roots: QuadraticRoots;
    if (D === 0n) roots = {kind: 'double-real', value: h, multiplicity: 2};
    else {
        const {outside, radicand} = radicalParts(Math.abs(discriminant));
        const absA = A < 0n ? -A : A;
        // Using |2a| for the positive radius preserves the ordering even for a < 0.
        const coefficient = fraction(BigInt(outside), 2n * absA);
        const signedB = A < 0n ? B : -B;
        roots = {kind: D > 0n ? 'real-pair' : 'nonreal-pair', center: h, offset: {coefficient, radicand}, multiplicity: 1,
            rationalValues: D > 0n && radicand === 1 ? [fraction(signedB - BigInt(outside), 2n * absA),
                fraction(signedB + BigInt(outside), 2n * absA)] : null};
    }
    return {a, b, c, discriminant, square, roots};
}

export const squareEquivalences = ['standard-zero', 'scaled-terms', 'completed-square', 'square-root-branches', 'isolated-roots'] as const;
export const coefficientNames = [['a', 'b', 'c'], ['A', 'B', 'C'], ['p', 'q', 'r']] as const;

function sameEvidence(actual: unknown, expected: unknown): boolean {
    if (Object.is(actual, expected)) return true;
    if (Array.isArray(expected)) return isDenseArray(actual) && actual.length === expected.length
        && expected.every((value, i) => sameEvidence(actual[i], value));
    return isRecord(expected) && isRecord(actual) && Object.keys(expected).every(key =>
        Object.hasOwn(actual, key) && sameEvidence(actual[key], expected[key]));
}

function validGeneral(value: unknown): value is GeneralQuadraticCertificate {
    return isRecord(value) && value.field === 'complex' && value.leadingNonzero === true
        && coefficientNames.some(names => sameEvidence(value.coefficients, names))
        && (value.squareRootSymbol === 'w' || value.squareRootSymbol === 's') && sameEvidence(value.equivalences, squareEquivalences)
        && sameEvidence(value.multiplicities, {zeroDiscriminant: 2, nonzeroDiscriminant: 1});
}

export function isQuadraticEquationProblem(value: unknown): value is QuadraticEquationProblem {
    if (!isRecord(value) || !validGeneral(value.general) || (value.symbol !== 'x' && value.symbol !== 't' && value.symbol !== 'u')
        || !isSafeInteger(value.a) || !isSafeInteger(value.b) || !isSafeInteger(value.c)) return false;
    try {
        const certificate = quadraticSpecialization(value.a, value.b, value.c);
        if (!sameEvidence(value, certificate)) return false;
        const {roots} = certificate;
        if (Object.hasOwn(value, 'realSolutionSet')) {
            const real = value.realSolutionSet;
            const expected = roots.kind === 'nonreal-pair' ? 0 : roots.kind === 'double-real' ? 1 : 2;
            if (!isRecord(real) || real.domain !== 'real' || real.distinctCount !== expected || value.givenForm !== 'expanded') return false;
        }
        if (Object.hasOwn(value, 'functionIdentity')) {
            const form = value.functionIdentity;
            if (!isRecord(form) || form.domain !== 'real' || form.left !== 'expanded' || value.givenForm !== 'expanded') return false;
            if (form.right === 'linear-product') {
                if (roots.kind !== 'double-real' && !roots.rationalValues) return false;
            } else if (form.right !== 'vertex-form') return false;
        }
        if (value.givenForm === 'bare-square') return value.a === 1 && value.b === 0 && value.c < 0
            && roots.kind === 'real-pair' && roots.rationalValues !== null;
        if (value.givenForm === 'grouped-products') return roots.kind === 'double-real' || roots.kind === 'real-pair' && roots.rationalValues !== null;
        return value.givenForm === 'scaled-square' || value.givenForm === 'expanded';
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
