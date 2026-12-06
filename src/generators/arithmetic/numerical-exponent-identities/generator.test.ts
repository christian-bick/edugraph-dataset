import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {NumericalExponentIdentitiesGenerator} from './generator.ts';

it('produces the exact mathematical witnesses across selectable profiles', () => {
    const generator = new NumericalExponentIdentitiesGenerator();
    for (const profile of ['zero', 'positive', 'negative', 'mixed'] as const) {
        const operations = new Set<string>();
        const rightExponents = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            operations.add(data.operation);
            const {base, first, second, operation, numerator, denominator} = data;
            rightExponents.add(second);
            const expectedExponent = operation === 'product' ? first + second
                : operation === 'quotient' ? first - second : first * second;
            expect(Number.isSafeInteger(numerator) && Number.isSafeInteger(denominator)).toBe(true);
            expect(BigInt(numerator)).toBe(BigInt(base) ** BigInt(Math.max(0, expectedExponent)));
            expect(BigInt(denominator)).toBe(BigInt(base) ** BigInt(Math.max(0, -expectedExponent)));
            if (profile === 'positive') expect(Math.min(first, second)).toBeGreaterThan(0);
            if (profile === 'negative') expect(Math.max(first, second)).toBeLessThan(0);
            if (profile === 'zero') {
                expect(first === 0 || second === 0).toBe(true);
                expect(Math.min(first, second, data.combined)).toBeGreaterThanOrEqual(0);
            } else {
                expect(data.combined).not.toBe(0);
            }
            if (profile === 'mixed') expect(first * second).toBeLessThan(0);
        }
        expect(operations.size).toBe(3);
        expect(rightExponents.size).toBeGreaterThan(3);
    }
});

it('rejects a missing exponent profile', () => {
    expect(() => new NumericalExponentIdentitiesGenerator().generate({})).toThrow();
});
