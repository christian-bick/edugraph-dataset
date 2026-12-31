import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {PrimeFactorizationGenerator} from './generator.ts';

it('varies the composite and preserves the multiplicity of each prime', () => {
    const generator = new PrimeFactorizationGenerator();
    const composites = new Set<number>();
    const repeated = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        const {factors, composite} = data;
        expect(factors.every(factor => [2, 3, 5, 7].includes(factor))).toBe(true);
        expect(factors.reduce((product, factor) => product * factor, 1)).toBe(composite);
        expect(composite).toBeLessThan(100);
        expect(new Set(factors).size).toBeLessThan(factors.length);
        composites.add(composite);
        for (const factor of factors.filter((value, index) => factors.indexOf(value) !== index)) repeated.add(factor);
        setSeed(seed);
        expect(generator.generate().data).toEqual(data);
    }
    expect(composites.size).toBeGreaterThanOrEqual(13);
    expect(repeated).toEqual(new Set([2, 3, 5, 7]));
});
