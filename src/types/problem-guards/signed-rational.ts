import type {RationalSign, SignedRational} from '../problems.ts';
import {isRecord, isSafeInteger} from './values.ts';

/** Greatest common divisor of an integer and a positive denominator. */
export function rationalDivisor(numerator: bigint, denominator: bigint): bigint {
    let first = numerator < 0n ? -numerator : numerator;
    let second = denominator;
    while (second !== 0n) [first, second] = [second, first % second];
    return first;
}

/** Supplied values must already be reduced and have a positive denominator. */
export function isCanonicalSignedRational(value: unknown): value is SignedRational {
    return isRecord(value) && isSafeInteger(value.numerator) && isSafeInteger(value.denominator) && value.denominator > 0
        && rationalDivisor(BigInt(value.numerator), BigInt(value.denominator)) === 1n;
}

/** Compare canonical values using exact cross-products, even near the safe-integer limit. */
export function compareSignedRationals(first: SignedRational, second: SignedRational): RationalSign {
    const left = BigInt(first.numerator) * BigInt(second.denominator);
    const right = BigInt(second.numerator) * BigInt(first.denominator);
    return left < right ? -1 : left > right ? 1 : 0;
}
