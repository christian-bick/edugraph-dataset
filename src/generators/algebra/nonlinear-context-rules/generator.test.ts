import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {NonlinearContextRulesGenerator} from './generator.ts';

const generator = new NonlinearContextRulesGenerator();
it.each(['quadratic', 'exponential', 'inverse'] as const)('generates varied coherent %s witnesses', family => {
    const identities = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({family});
        expect(data.family).toBe(family);
        if (data.family === 'quadratic') expect(data.peak - data.decrease * data.peakAt ** 2).toBeGreaterThan(0);
        if (data.family === 'exponential') expect(data.initial * data.factor ** data.limit).toBeGreaterThan(data.initial);
        if (data.family === 'inverse') expect(data.pairs.every(value => data.product % value === 0)).toBe(true);
        identities.add(JSON.stringify(data));
    }
    expect(identities.size).toBeGreaterThan(10);
    expect(() => generator.generate({family: 'linear'} as never)).toThrow('fixed-product');
});

it('rejects an empty configuration', () => {
    expect(() => new NonlinearContextRulesGenerator().generate({})).toThrow('Required field "family" is missing.');
});
