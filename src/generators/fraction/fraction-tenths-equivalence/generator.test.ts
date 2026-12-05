import {afterEach, describe, expect, it, vi} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import * as rng from '../../../lib/random.ts';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {FractionTenthsEquivalenceGenerator} from './generator.ts';

afterEach(() => vi.restoreAllMocks());

describe('tenths-to-hundredths equivalence', () => {
    it('scales every supported tenth by ten, including the whole boundary', () => {
        const numerators = new Set<number>();
        const generator = new FractionTenthsEquivalenceGenerator();
        for (const fractionMagnitude of ['unit-tenth', 'non-unit-tenths', 'equal-whole'] as const) for (let seed = 0; seed < 200; seed++) {
            setSeed(seed);
            const data = generator.generate({fractionMagnitude}).data;
            expect(data.tenths.denominator).toBe(10);
            expect(data.hundredths.denominator).toBe(100);
            expect(data.hundredths.numerator).toBe(data.tenths.numerator * 10);
            expect(data.scaleFactor).toBe(10);
            expect(data.tenths.numerator < data.tenths.denominator).toBe(fractionMagnitude !== 'equal-whole');
            numerators.add(data.tenths.numerator);
        }
        expect([...numerators].sort((a, b) => a-b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('partitions all ten original numerators without dropping the equal-whole boundary', () => {
        const draw = vi.spyOn(rng, 'random');
        const numerators: number[] = [];
        const generator = new FractionTenthsEquivalenceGenerator();
        for (let index = 0; index < 9; index++) {
            draw.mockReturnValue(index === 0 ? 0 : (index - 0.5) / 8);
            numerators.push(generator.generate({fractionMagnitude: index === 0 ? 'unit-tenth' : 'non-unit-tenths'}).data.tenths.numerator);
        }
        draw.mockReturnValue(1 - Number.EPSILON);
        numerators.push(generator.generate({fractionMagnitude: 'equal-whole'}).data.tenths.numerator);
        expect(numerators).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        expect(draw).toHaveBeenCalledTimes(10);
    });

    it('witnesses canonical upper100 through required scaling for every supported numerator', () => {
        const draw = vi.spyOn(rng, 'random');
        const generator = new FractionTenthsEquivalenceGenerator();
        const range = createCanonicalNumericRange(100);
        const numerators: number[] = [];
        for (let numerator = 1; numerator <= 10; numerator++) {
            draw.mockReturnValue(numerator === 1 || numerator === 10 ? 0.5 : (numerator - 1.5) / 8);
            const {data} = generator.generate({fractionMagnitude: numerator === 1 ? 'unit-tenth' : numerator < 10 ? 'non-unit-tenths' : 'equal-whole'});
            const values = [
                data.tenths.numerator / data.tenths.denominator,
                data.hundredths.numerator / data.hundredths.denominator,
                data.tenths.numerator, data.tenths.denominator,
                data.hundredths.numerator, data.hundredths.denominator,
                data.scaleFactor, data.sharedWhole
            ];
            expect(hasCanonicalRangeWitness(values, range)).toBe(true);
            expect(Math.max(...values)).toBe(100);
            expect(Math.min(...values)).toBeLessThan(5);
            numerators.push(data.tenths.numerator);
        }
        expect(numerators).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        expect(draw).toHaveBeenCalledTimes(10);
    });

    it('requires a supported magnitude before generating', () => {
        const generator = new FractionTenthsEquivalenceGenerator();
        expect(() => generator.generate({})).toThrow();
        expect(() => generator.generate({fractionMagnitude: 'mixed'} as never)).toThrow(/magnitude/);
    });
});
