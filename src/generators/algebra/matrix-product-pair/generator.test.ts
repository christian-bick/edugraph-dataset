import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

describe('matrix products', () => {
    it.each(['matrix', 'column', 'image'] as const)('checks the conformable factors and each dot product for %s', shape => {
        const sizes = new Set<string>();
        for (let seed = 1; seed <= 60; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({shape});
            const rows = data.left.length, inner = data.right.length, columns = data.right[0]!.length;
            sizes.add([rows, inner, columns].join(','));
            expect(data.left.every(row => row.length === inner)).toBe(true);
            expect(shape === 'matrix' ? columns >= 2 : columns === 1).toBe(true);
            expect(data.result).toHaveLength(rows);
            for (let i = 0; i < rows; i++) {
                expect(data.result[i]).toHaveLength(columns);
                for (let j = 0; j < columns; j++) {
                    const factors = data.left[i]!.map((n, k) => n * data.right[k]![j]! || 0);
                    expect(data.terms[i]![j]).toEqual(factors);
                    expect(data.result[i]![j]).toBe(factors.reduce((a, b) => a + b, 0));
                }
            }
        }
        expect(sizes.size).toBeGreaterThan(6);
    });

    it('requires a shape in the generator config', () => expect(() => generator.generate({})).toThrow());
});
