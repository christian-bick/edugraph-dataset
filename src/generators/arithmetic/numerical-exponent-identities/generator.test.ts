import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {NumericalExponentIdentitiesGenerator} from './generator.ts';

it('produces the exact mathematical witnesses across selectable profiles', () => {
    const generator = new NumericalExponentIdentitiesGenerator();
    for (const profile of ['any', 'positive', 'negative'] as const) {
        const operations = new Set<string>();
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            operations.add(data.operation);
            const {base, first, second, operation, numerator, denominator} = data;
            const expected = operation === 'product' ? base ** first * base ** second
                : operation === 'quotient' ? base ** first / base ** second : (base ** first) ** second;
            expect(numerator / denominator).toBeCloseTo(expected);
            if (profile === 'positive') expect(Math.min(first, second)).toBeGreaterThan(0);
            if (profile === 'negative') expect(Math.max(first, second)).toBeLessThan(0);
        }
        expect(operations.size).toBe(3);
    }
});
