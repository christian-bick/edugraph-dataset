import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

describe('complex conjugate relations', () => {
    it.each(['conjugate', 'modulus', 'quotient'] as const)('checks the %s arithmetic', operation => {
        for (let seed = 1; seed <= 80; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({operation});
            const {number, conjugate, dividend, adjustedDividend, modulusSquared} = data;
            const {real: a, imaginary: b} = number;
            expect(conjugate).toEqual({real: a, imaginary: -b || 0});
            expect(modulusSquared).toBe(a * a + b * b);
            expect(adjustedDividend.real * a - adjustedDividend.imaginary * b).toBe(dividend.real * modulusSquared);
            expect(adjustedDividend.real * b + adjustedDividend.imaginary * a).toBe(dividend.imaginary * modulusSquared);
            if (operation === 'quotient') expect(b).not.toBe(0);
        }
    });

    it('requires an operation', () => expect(() => generator.generate({})).toThrow());
});
