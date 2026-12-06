import type {SignedDistributiveProductExample, SignedDistributiveProductProblem, SignedRational} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

const areOpposite = (given: SignedRational, opposite: SignedRational): boolean =>
    given.numerator === -opposite.numerator && given.denominator === opposite.denominator;

function isProductExample(value: unknown): value is SignedDistributiveProductExample {
    if (!isRecord(value)) return false;
    const {first, second, firstOpposite, secondOpposite, positiveProduct, mixedProduct, doubleNegativeProduct} = value;
    return isCanonicalSignedRational(first) && first.numerator > 0 && isCanonicalSignedRational(second) && second.numerator > 0
        && isCanonicalSignedRational(firstOpposite) && areOpposite(first, firstOpposite)
        && isCanonicalSignedRational(secondOpposite) && areOpposite(second, secondOpposite)
        && isCanonicalSignedRational(positiveProduct)
        && BigInt(first.numerator) * BigInt(second.numerator) * BigInt(positiveProduct.denominator)
            === BigInt(positiveProduct.numerator) * BigInt(first.denominator) * BigInt(second.denominator)
        && isCanonicalSignedRational(mixedProduct) && areOpposite(positiveProduct, mixedProduct)
        && isCanonicalSignedRational(doubleNegativeProduct) && areOpposite(mixedProduct, doubleNegativeProduct);
}

export function isSignedDistributiveProductProblem(value: unknown): value is SignedDistributiveProductProblem {
    if (!isRecord(value) || value.kind !== 'signed-distributive-products'
        || !isProductExample(value.unitExample) || !isProductExample(value.rationalExample)) return false;
    const {unitExample, rationalExample} = value;
    return unitExample.first.numerator === unitExample.first.denominator && unitExample.second.numerator === unitExample.second.denominator
        && (rationalExample.first.denominator !== 1 || rationalExample.second.denominator !== 1);
}
