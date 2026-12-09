import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

describe('scalar vector products', () => {
    it.each(['drawing', 'components', 'magnitude', 'direction'] as const)('checks the %s profile across multiplier signs', quantity => {
        const signs = new Set<number>();
        for (let seed = 1; seed <= 120; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({quantity});
            signs.add(Math.sign(data.scalar));
            const [x, y] = data.vector;
            const [px, py] = data.product;
            expect(px).toBe(data.scalar * x || 0);
            expect(py).toBe(data.scalar * y || 0);
            expect(Math.abs(x * py - y * px)).toBe(0);
            expect(data.magnitude).toBeGreaterThan(0);
            expect(data.productMagnitude).toBe(Math.hypot(px, py));
            expect(data.direction).toBe(data.scalar === 0 ? 'none' : x * px + y * py < 0 ? 'opposite' : 'same');
            setSeed(seed * 7129);
            expect(generator.generate({quantity}).data).toEqual(data);
        }
        expect(signs).toEqual(new Set(quantity === 'direction' ? [-1, 1] : [-1, 0, 1]));
    });

    it('requires a selected quantity', () => expect(() => generator.generate({})).toThrow());
});
