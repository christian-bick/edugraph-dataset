import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

describe('ExponentialFunctionFormsGenerator', () => {
    it.each(['year', 'within-year'] as const)('builds a reproducible %s multiplier with real domain', givenPeriod => {
        const factors = new Set<number>();
        const intervals = new Set<number>();
        for (let seed = 1; seed <= 100; seed++) {
            setSeed(seed * 8_191);
            const {data} = generator.generate({givenPeriod});
            expect(data.start).toBeGreaterThan(0);
            const factor = data.givenFactor.numerator / data.givenFactor.denominator;
            factors.add(factor);
            intervals.add(data.periodsPerYear);
            expect(factor).toBeGreaterThan(0);
            expect(factor).not.toBe(1);
            expect(data.givenPeriod).toBe(givenPeriod);
            const time = 2.5;
            const fromOriginal = data.start * factor ** (givenPeriod === 'year' ? time : data.periodsPerYear * time);
            const fromRewritten = data.start * (factor ** (givenPeriod === 'year' ? 1 / data.periodsPerYear : data.periodsPerYear))
                ** (givenPeriod === 'year' ? data.periodsPerYear * time : time);
            expect(fromRewritten).toBeCloseTo(fromOriginal, 9);
            setSeed(seed * 8_191);
            expect(generator.generate({givenPeriod}).data).toEqual(data);
        }
        expect([...factors].some(value => value > 1)).toBe(true);
        expect([...factors].some(value => value < 1)).toBe(true);
        expect(intervals).toEqual(new Set([2,4,12]));
    });

    it('rejects a missing or invalid interval', () => {
        expect(() => generator.generate({})).toThrow('givenPeriod');
        expect(() => generator.generate({givenPeriod: 'weekly'} as never)).toThrow('supported interval');
    });
});
