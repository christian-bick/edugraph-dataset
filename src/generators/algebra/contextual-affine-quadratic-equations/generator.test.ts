import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ContextualAffineQuadraticEquationsGenerator} from './generator.ts';

it('has exactly one admissible quantity in both settings', () => {
    const generator = new ContextualAffineQuadraticEquationsGenerator();
    for (let seed = 0; seed <= 30; seed++) {
        setSeed(4913 * seed);
        const first = generator.generate({profile: 'affine'}).data;
        if (first.kind !== 'affine-purchase') throw new Error('Expected a purchase.');
        expect((first.total - first.initial) / first.perItem).toBe(first.quantity);
        expect(first.quantity).toBeGreaterThan(0);
        const second = generator.generate({profile: 'quadratic'}).data;
        if (second.kind !== 'rectangular-area') throw new Error('Expected a rectangle.');
        expect(second.width * (second.width + second.difference)).toBe(second.area);
        expect((-second.length) * (-second.length + second.difference)).toBe(second.area);
        expect(second.width).toBeGreaterThan(0);
        expect(-second.length).toBeLessThan(0);
    }
});
