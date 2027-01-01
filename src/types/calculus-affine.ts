import {addAffineScalars, affineScalar, multiplyAffineScalars, subtractAffineScalars} from './problem-guards/algebra-affine.ts';
import {isCanonicalSignedRational} from './problem-guards/signed-rational.ts';
import {isRecord, isSafeInteger} from './problem-guards/values.ts';
import type {AlgebraicScalar} from './problems.ts';

export type CalculusAffineRule = Readonly<{slope: number; intercept: number}>;
export type CalculusInterval = readonly [start: number, end: number];

export const calculusFraction = (numerator: number, denominator = 1): AlgebraicScalar =>
    affineScalar(BigInt(numerator), BigInt(denominator));
export const isCalculusAffineRule = (rule: unknown): rule is CalculusAffineRule =>
    isRecord(rule) && isSafeInteger(rule.slope) && Math.abs(rule.slope) <= 5 && rule.slope !== 0
    && isSafeInteger(rule.intercept) && Math.abs(rule.intercept) <= 50;
export const isExactCalculusValue = (actual: unknown, expected: AlgebraicScalar): boolean =>
    isCanonicalSignedRational(actual) && actual.numerator === expected.numerator && actual.denominator === expected.denominator;

export function affineCalculusValue(rule: CalculusAffineRule, x: AlgebraicScalar): AlgebraicScalar {
    return addAffineScalars(multiplyAffineScalars(calculusFraction(rule.slope), x), calculusFraction(rule.intercept));
}

export function affineCalculusIntegral(rule: CalculusAffineRule, from: AlgebraicScalar, to: AlgebraicScalar): AlgebraicScalar {
    const meanHeight = multiplyAffineScalars(calculusFraction(1, 2),
        addAffineScalars(affineCalculusValue(rule, from), affineCalculusValue(rule, to)));
    return multiplyAffineScalars(subtractAffineScalars(to, from), meanHeight);
}
