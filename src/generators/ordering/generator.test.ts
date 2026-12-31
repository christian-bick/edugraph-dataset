import {describe, expect, it} from 'vitest';
import {setSeed} from '../../lib/random.ts';
import {OrderingGenerator} from './generator.ts';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../lib/canonical-numeric-range.ts';

describe('OrderingGenerator', () => {
    const generator = new OrderingGenerator();

    it('should have the correct type', () => {
        expect(generator.type).toBe('ordering');
    });

    it('should strictly validate every required config field', () => {
        expect(() => generator.generate({} as any)).toThrow();
        expect(() => generator.generate({requireNegative: true, requireZero: true} as any)).toThrow();
        expect(() => generator.generate({
            range: {min: 1, max: 10},
            requireZero: true
        } as any)).toThrow();
    });

    it('should prove zero and negative scope requirements for every seed', () => {
        for (const requireZero of [false, true]) {
            for (const requireNegative of [false, true]) {
                for (let seed = 0; seed < 50; seed++) {
                    setSeed(seed);
                    const stub = generator.generate({
                        requireZero,
                        requireNegative,
                        range: {min: 1, max: 10}
                    });
                    expect(stub).not.toBeNull();
                    const numbers = stub!.data.numbers;
                    expect(numbers).toHaveLength(5);
                    expect(new Set(numbers).size).toBe(5);
                    expect(numbers.includes(0)).toBe(requireZero);
                    expect(numbers.some((number: number) => number < 0)).toBe(requireNegative);
                    expect(numbers.every((number: number) => Math.abs(number) <= 10)).toBe(true);
                    expect(numbers).toEqual([...numbers].sort((left, right) => left - right));
                }
            }
        }
    });

    it('should return null when the requested range cannot supply five unique numbers', () => {
        expect(generator.generate({
            requireZero: false,
            requireNegative: false,
            range: {min: 1, max: 4}
        })).toBeNull();
    });

    it('should be deterministic with the same seed', () => {
        const config = {
            requireZero: true,
            requireNegative: true,
            range: {min: 1, max: 10}
        };
        setSeed(123);
        const first = generator.generate(config);
        setSeed(123);
        expect(generator.generate(config)).toEqual(first);
    });

    it.each([0, 5, 10, 20])('draws close and mixed-width whole numbers through one million above %s', minimum => {
        const range = createCanonicalNumericRange(1_000_000, minimum);
        let includesEndpoint = false;
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const numbers = generator.generate({range, requireNegative: false, requireZero: false})!.data.numbers;

            expect(numbers).toHaveLength(5);
            expect(new Set(numbers).size).toBe(5);
            expect(numbers.every(number => number > 0)).toBe(true);
            expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
            expect(hasCanonicalRangeWitness(numbers, range)).toBe(true);
            expect(numbers.at(-1)! - numbers.at(-2)!).toBe(1);
            expect(new Set(numbers.map(number => String(number).length)).size).toBeGreaterThan(1);
            includesEndpoint ||= numbers.includes(1_000_000);
        }
        expect(includesEndpoint).toBe(true);
    });

    it('can include zero and negative values in the wide ordering domain when requested', () => {
        const config = {range: {min: 0, max: 1_000_000}, requireNegative: true, requireZero: true};
        const numbers = generator.generate(config)!.data.numbers;
        expect(numbers.length).toBe(5);
        expect(numbers[0]).toBeLessThan(0);
        expect(numbers).toContain(0);
        expect(generator.generate({...config, range: {...config.range, min: 5}})).toBeNull();
    });
});
