import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {WholeAndFractionQuantitiesGenerator} from './generator.ts';

it('varies independent counts and proper fractions across each setting', () => {
    const generator = new WholeAndFractionQuantitiesGenerator();
    const settings = new Set<string>();
    const counts = new Set<number>();
    const fractions = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(data.kind).toBe('whole-and-fraction-quantity');
        expect(data.count).toBeGreaterThanOrEqual(4);
        expect(data.count).toBeLessThan(10);
        expect(data.usedParts).toBeGreaterThan(1);
        expect(data.equalParts).toBeGreaterThan(data.usedParts);
        settings.add(data.context);
        counts.add(data.count);
        fractions.add(`${data.usedParts}/${data.equalParts}`);
        setSeed(seed);
        expect(generator.generate().data).toEqual(data);
    }
    expect(settings.size).toBe(3);
    expect(counts.size).toBe(6);
    expect(fractions.size).toBe(6);
});
