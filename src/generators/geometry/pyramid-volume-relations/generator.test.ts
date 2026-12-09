import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('checks polygon area, volume and both inverse measurements', () => {
    const modes = new Set<string>();
    for (let seed = 1; seed <= 54; seed++) {
        setSeed(seed * 7129);
        const {data} = generator.generate();
        const {base, baseArea, width, depth, height, volume, inverseUnknown} = data;
        expect(baseArea).toBe(base === 'rectangle' ? width * depth : width * depth / 2);
        expect(volume).toBe(baseArea * height / 3);
        expect(3 * volume / height).toBe(baseArea);
        expect(3 * volume / baseArea).toBe(height);
        modes.add(base + inverseUnknown);
    }
    expect(modes.size).toBe(4);
});
