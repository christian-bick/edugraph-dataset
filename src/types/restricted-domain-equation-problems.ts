import type {PolynomialCoefficients} from './polynomial-operation-problems.ts';

type Polynomial = PolynomialCoefficients;
export type OriginalDomain =
    | Readonly<{kind: 'all-real'}>
    | Readonly<{kind: 'exclude'; input: number}>
    | Readonly<{kind: 'at-least' | 'at-most'; numerator: number; denominator: number}>;

/** values in a transformed equation need an independent check in the original equation. */
export type RationalCandidate = Readonly<{
    input: number; leftNumerator: number; leftDenominator: number;
    rightNumerator: number; rightDenominator: number; accepted: boolean;
}>;
export type RadicalCandidate = Readonly<{
    input: number; radicand: number; isolatedRight: number;
    principalRoot: number; originalLeft: number; originalRight: number; accepted: boolean;
}>;

type EquationEvidence = Readonly<{
    domain: OriginalDomain;
    /** After moving the transformed terms to the same side, this polynomial equals zero.
     * The leading coefficient times the listed linear factors reproduces it exactly. */
    transformed: Polynomial; rootsWithMultiplicity: readonly number[];
    solutions: readonly number[];
}>;

export type RationalEquationData = Readonly<{
    kind: 'rational'; leftNumerator: Polynomial; rightNumerator: Polynomial;
    /** The left denominator is x - pole. The right denominator is the same one or 1. */
    pole: number; sharedDenominator: boolean; clearedRight: Polynomial;
    checks: readonly RationalCandidate[];
}> & EquationEvidence;

export type RadicalEquationData = Readonly<{
    kind: 'radical'; index: 2 | 3 | 4; radicand: Polynomial;
    /** root(radicand) + shift = originalRight; subtraction of shift isolates the root. */
    shift: number; originalRight: Polynomial; isolatedRight: Polynomial; poweredRight: Polynomial;
    checks: readonly RadicalCandidate[];
}> & EquationEvidence;
export type RestrictedEquation = RationalEquationData | RadicalEquationData;

export type RestrictedDomainEquationProblem = Readonly<{
    solve: RestrictedEquation;
    /** A possible learner construction; the specified input passes the transformed equation only. */
    construction: Readonly<{equation: RestrictedEquation; extraneousInput: number}>;
    /** The equation for upstream travel is distance / (still-water speed - current) = hours.
     * Admissible still-water speed exceeds the current. */
    upstreamTrip: Readonly<{currentKmh: number; distanceKm: number; hours: number; stillWaterKmh: number;
        equation: RationalEquationData}>;
}>;
