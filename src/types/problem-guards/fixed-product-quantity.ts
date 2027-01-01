import type {FixedProductQuantityProblem} from '../fixed-product-quantity.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord, isSafeInteger} from './values.ts';

export function isFixedProductQuantity(value: unknown): value is FixedProductQuantityProblem {
    if (!isRecord(value) || value.kind !== 'fixed-product-quantity') return false;
    const {originalSpeed, originalTime, newSpeed, newTime, distance} = value;
    if (!isSafeInteger(originalSpeed) || !isSafeInteger(newSpeed) || !isSafeInteger(distance)
        || originalSpeed <= 0 || newSpeed <= 0 || originalSpeed === newSpeed || distance <= 0
        || !isCanonicalSignedRational(originalTime) || !isCanonicalSignedRational(newTime)
        || originalTime.numerator <= 0 || newTime.numerator <= 0) return false;
    return BigInt(originalSpeed) * BigInt(originalTime.numerator) === BigInt(distance) * BigInt(originalTime.denominator)
        && BigInt(newSpeed) * BigInt(newTime.numerator) === BigInt(distance) * BigInt(newTime.denominator);
}
