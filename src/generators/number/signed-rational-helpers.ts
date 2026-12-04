import {GeneratorValidationError} from '../../lib/errors.ts';
import {compareSignedRationals as compare, isCanonicalSignedRational, rationalDivisor} from '../../types/problem-guards/signed-rational.ts';
import type {RationalSign, SignedRational} from '../../types/problems.ts';

export {isCanonicalSignedRational} from '../../types/problem-guards/signed-rational.ts';

const helperId = 'signed-rational-relations';

/** Construct an exact reduced rational; zero has a single canonical representation. */
export function makeSignedRational(numerator: number, denominator: number): SignedRational {
    if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator <= 0) {
        throw new GeneratorValidationError(helperId, 'Rational components must be safe integers with a positive denominator.');
    }
    if (numerator === 0) return {numerator: 0, denominator: 1};
    const divisor = rationalDivisor(BigInt(numerator), BigInt(denominator));
    return {numerator: Number(BigInt(numerator) / divisor), denominator: Number(BigInt(denominator) / divisor)};
}

function assertCanonical(value: SignedRational): void {
    if (!isCanonicalSignedRational(value)) {
        throw new GeneratorValidationError(helperId, 'Expected a canonical signed rational.');
    }
}

export function negateSignedRational(value: SignedRational): SignedRational {
    assertCanonical(value);
    return makeSignedRational(-value.numerator, value.denominator);
}

export function absoluteSignedRational(value: SignedRational): SignedRational {
    assertCanonical(value);
    return makeSignedRational(Math.abs(value.numerator), value.denominator);
}

/** BigInt cross-products remain exact even when safe input components have unsafe products. */
export function compareSignedRationals(first: SignedRational, second: SignedRational): RationalSign {
    assertCanonical(first);
    assertCanonical(second);
    return compare(first, second);
}
