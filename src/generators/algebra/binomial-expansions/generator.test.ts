import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {binomialTerms, isBinomialExpansion} from '../../../types/problem-guards/binomial-expansion.ts';
import {BinomialExpansionsGenerator} from './generator.ts';

const generator = new BinomialExpansionsGenerator();

describe('indexed binomial terms', () => {
    it('replays exact expansions with signed factors for different positive powers', () => {
        const powers = new Set<number>();
        const signs = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({});
            expect(isBinomialExpansion(data)).toBe(true);
            expect(data.terms).toHaveLength(data.power + 1);
            for (const [k, term] of data.terms.entries()) {
                expect(term.index).toBe(k);
                expect(term.firstExponent + term.secondExponent).toBe(data.power);
                expect(term.binomialCoefficient).toBe(data.terms[data.power - k]!.binomialCoefficient);
            }
            for (const [x, y] of [[1, 0], [0, -1], [1, 1], [2, -3]] as const) {
                const total = data.terms.reduce((s, t) => s + t.coefficient * x ** t.firstExponent * y ** t.secondExponent, 0);
                expect(total).toBe((data.first.coefficient * x + data.second.coefficient * y) ** data.power);
            }
            powers.add(data.power);
            signs.add(Math.sign(data.second.coefficient));
            setSeed(seed);
            expect(generator.generate({}).data).toEqual(data);
        }
        expect(powers).toEqual(new Set([2, 3, 4, 5]));
        expect(signs).toEqual(new Set([-1, 1]));
    });

    it('handles the first positive power, signs, all complementary exponents and the largest exact row', () => {
        expect(binomialTerms(1, -2, 3).map(t => t.coefficient)).toEqual([-2, 3]);
        const cube = binomialTerms(3, 2, -1);
        expect(cube.map(t => [t.binomialCoefficient, t.firstExponent, t.secondExponent, t.coefficient]))
            .toEqual([[1, 3, 0, 8], [3, 2, 1, -12], [3, 1, 2, 6], [1, 0, 3, -1]]);
        expect(binomialTerms(56, 1, 1)[28]?.binomialCoefficient).toBe(7648690600760440);
        expect(() => binomialTerms(57, 1, 1)).toThrow('exact row');
        expect(() => binomialTerms(56, 2, 1)).toThrow('safe integer range');
        expect(() => binomialTerms(0, 1, 1)).toThrow('exact row');
    });

    it('requires a configuration object even though the theorem capabilities are invariant', () => {
        expect(() => generator.generate(null as never)).toThrow('Configuration object');
    });
});
