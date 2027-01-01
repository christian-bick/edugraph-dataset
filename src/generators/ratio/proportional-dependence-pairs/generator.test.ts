import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isProportionalDependencePair} from '../../../types/problem-guards/proportional-dependence-pair.ts';
import {ProportionalDependencePairsGenerator} from './generator.ts';

it('draws distinct comparable tables with exact fixed rate and fixed product', () => {
    const generator = new ProportionalDependencePairsGenerator();
    const seenOrder = new Set<boolean>();
    const worksheets = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isProportionalDependencePair(data)).toBe(true);
        expect(isProportionalDependencePair({...data, inverse: {...data.inverse, product: data.inverse.product - 1}})).toBe(false);
        seenOrder.add(data.inverseFirst);
        worksheets.add(JSON.stringify(data));
        setSeed(seed);
        expect(generator.generate().data).toEqual(data);
    }
    expect(seenOrder.size).toBe(2);
    expect(worksheets.size).toBeGreaterThan(30);
});
