import {expect, it, vi} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as rng from '../../../lib/random.ts';
import {isSignedDistributiveProductProblem} from '../../../types/problem-guards/signed-distributive-products.ts';
import type {SignedRational} from '../../../types/problems.ts';
import {SignedDistributiveProductsGenerator} from './generator.ts';

const valueOf = (rational: SignedRational) => rational.numerator / rational.denominator;
const range = createCanonicalNumericRange(5);

it('covers every permitted ordered rational pair with exact bounded zero-sum derivations', () => {
    const magnitudes = [2 / 3, 3 / 4, 4 / 3, 3 / 2, 5 / 3, 2, 5 / 2, 3];
    const expected = new Set(magnitudes.flatMap(first => magnitudes.filter(second =>
        first !== second && (!Number.isInteger(first) || !Number.isInteger(second)) && first * second <= 5
    ).map(second => `${first}:${second}`)));
    expect(expected.size).toBe(52);

    const generator = new SignedDistributiveProductsGenerator();
    const random = vi.spyOn(rng, 'random');
    try {
        const seen = new Set<string>();
        for (let index = 0; index < expected.size; index++) {
            random.mockClear().mockReturnValueOnce((index + 0.5) / expected.size);
            const {data} = generator.generate({});
            expect(random).toHaveBeenCalledTimes(1);
            expect(isSignedDistributiveProductProblem(data)).toBe(true);
            const {first, second} = data.rationalExample;
            seen.add(`${valueOf(first)}:${valueOf(second)}`);
            for (const example of [data.unitExample, data.rationalExample]) {
                const {first, second, firstOpposite, secondOpposite, positiveProduct, mixedProduct, doubleNegativeProduct} = example;
                expect(first.numerator * firstOpposite.denominator + firstOpposite.numerator * first.denominator).toBe(0);
                expect(second.numerator * secondOpposite.denominator + secondOpposite.numerator * second.denominator).toBe(0);
                expect(first.numerator * second.numerator * positiveProduct.denominator)
                    .toBe(positiveProduct.numerator * first.denominator * second.denominator);
                expect(firstOpposite.numerator * second.numerator * mixedProduct.denominator)
                    .toBe(mixedProduct.numerator * firstOpposite.denominator * second.denominator);
                expect(firstOpposite.numerator * secondOpposite.numerator * doubleNegativeProduct.denominator)
                    .toBe(doubleNegativeProduct.numerator * firstOpposite.denominator * secondOpposite.denominator);
                expect(positiveProduct.numerator * mixedProduct.denominator + mixedProduct.numerator * positiveProduct.denominator).toBe(0);
                expect(mixedProduct.numerator * doubleNegativeProduct.denominator
                    + doubleNegativeProduct.numerator * mixedProduct.denominator).toBe(0);
                expect(hasCanonicalRangeWitness([0, ...Object.values(example).map(valueOf)], range)).toBe(true);
            }
        }
        expect(seen).toEqual(expected);
    } finally {
        random.mockRestore();
    }
});
