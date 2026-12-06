import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {isSignedDistributiveProductProblem} from '../../../types/problem-guards/signed-distributive-products.ts';
import {SignedDistributiveProductsGenerator} from './generator.ts';

it('rejects missing configuration before selecting a pair', () => {
    setSeed(12);
    const state = getRandomState();
    expect(() => new SignedDistributiveProductsGenerator().generate(null as never)).toThrow(GeneratorValidationError);
    expect(getRandomState()).toBe(state);
});

it('replays the unit example, nonintegral example and random continuation', () => {
    const generator = new SignedDistributiveProductsGenerator();
    setSeed(93);
    const problem = generator.generate({});
    const continuation = getRandomState();
    expect(isSignedDistributiveProductProblem(problem.data)).toBe(true);
    expect(problem.data.unitExample).toEqual({
        first: {numerator: 1, denominator: 1}, second: {numerator: 1, denominator: 1},
        firstOpposite: {numerator: -1, denominator: 1}, secondOpposite: {numerator: -1, denominator: 1},
        positiveProduct: {numerator: 1, denominator: 1}, mixedProduct: {numerator: -1, denominator: 1},
        doubleNegativeProduct: {numerator: 1, denominator: 1}
    });
    setSeed(93);
    expect(generator.generate({})).toEqual(problem);
    expect(getRandomState()).toBe(continuation);
});
