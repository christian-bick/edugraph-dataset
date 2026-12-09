import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('adds the precise scalar multiple of the retained equation and permits reversing it', () => {
    const factors = new Set<number>();
    for (let seed = 1; seed <= 120; seed++) {
        setSeed(seed * 7129);
        const {data} = generator.generate();
        const {retained, original, multiplier, replacement} = data;
        factors.add(multiplier);
        expect(multiplier).not.toBe(0);
        expect(replacement.map((c, i) => c - multiplier * retained[i]!)).toEqual([...original]);
        expect(replacement.map((c, i) => c - original[i]!)).toEqual(retained.map(c => multiplier * c || 0));
        setSeed(seed * 7129);
        expect(generator.generate().data).toEqual(data);
    }
    expect([...factors].some(k => k < 0)).toBe(true);
    expect([...factors].some(k => k > 0)).toBe(true);
});
