import {describe, expect, it} from 'vitest';
import type {SignedDistributiveProductProblem} from '../problems.ts';
import {isSignedDistributiveProductProblem} from './signed-distributive-products.ts';

const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const product = {
    kind: 'signed-distributive-products',
    unitExample: {first: q(1), second: q(1), firstOpposite: q(-1), secondOpposite: q(-1),
        positiveProduct: q(1), mixedProduct: q(-1), doubleNegativeProduct: q(1)},
    rationalExample: {first: q(3, 2), second: q(2, 3), firstOpposite: q(-3, 2), secondOpposite: q(-2, 3),
        positiveProduct: q(1), mixedProduct: q(-1), doubleNegativeProduct: q(1)}
} as const satisfies SignedDistributiveProductProblem;

describe('signed distributive product guard', () => {
    it('checks both cancellation equations and the positive product', () => {
        expect(isSignedDistributiveProductProblem(product)).toBe(true);
        expect(isSignedDistributiveProductProblem({...product, rationalExample: {...product.rationalExample, mixedProduct: q(1)}})).toBe(false);
        expect(isSignedDistributiveProductProblem({...product, rationalExample: {...product.rationalExample, doubleNegativeProduct: q(-1)}})).toBe(false);
        expect(isSignedDistributiveProductProblem({...product, rationalExample: {...product.rationalExample, firstOpposite: q(-1)}})).toBe(false);
    });

    it('requires both the negative-one proof and a nonintegral extension', () => {
        expect(isSignedDistributiveProductProblem({...product, unitExample: product.rationalExample})).toBe(false);
        expect(isSignedDistributiveProductProblem({...product, rationalExample: product.unitExample})).toBe(false);
    });
});
