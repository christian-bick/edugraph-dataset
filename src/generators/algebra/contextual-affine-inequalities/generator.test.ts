import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ContextualAffineInequalitiesGenerator} from './generator.ts';

it('samples all boundary modes and returns the last permitted whole number', () => {
    const generator = new ContextualAffineInequalitiesGenerator();
    const seen = new Set<string>();
    for (let seed = 0; seed <= 35; seed++) {
        setSeed(7013 * seed);
        const {data} = generator.generate();
        const {initial, perItem, maximum, budget, inclusive, remainder} = data;
        const valid = (n: number) => inclusive ? initial + perItem * n <= budget : initial + perItem * n < budget;
        expect(valid(maximum)).toBe(true);
        expect(valid(maximum + 1)).toBe(false);
        seen.add(`${inclusive}-${remainder === 0}`);
    }
    expect(seen.size).toBe(4);
});
