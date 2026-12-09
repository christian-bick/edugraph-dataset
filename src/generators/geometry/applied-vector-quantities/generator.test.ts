import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {appliedVectorQuantity, isAppliedVectorQuantity} from '../../../types/problem-guards/vector-quantity.ts';
import {AppliedVectorQuantitiesGenerator} from './generator.ts';

const generator = new AppliedVectorQuantitiesGenerator();
it('checks physical frame composition for forward and inverse problems, including other directed quantities', () => {
    const contexts = new Set<string>(), directions = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        setSeed(seed);
        expect(generator.generate({}).data).toEqual(data);
        expect(isAppliedVectorQuantity(data)).toBe(true);
        const {context, result, contribution, known} = data;
        if (context === 'aircraft-wind') expect(result.map((v, i) => v + contribution[i]!)).toEqual(known);
        else expect(known.map((v, i) => v + contribution[i]!)).toEqual(result);
        expect(result[0] ** 2 + result[1] ** 2).toBe(data.magnitude ** 2);
        expect(data.magnitude).toBeGreaterThan(0);
        contexts.add(context);
        result.forEach(n => directions.add(Math.sign(n)));
    }
    expect(contexts).toEqual(new Set(['ferry-current', 'aircraft-wind', 'two-pulls', 'hiking-legs']));
    expect(directions).toEqual(new Set([-1, 0, 1]));
});

it('rejects zero resultants with a requested direction, false model roles and erroneous scaling', () => {
    const data = appliedVectorQuantity('aircraft-wind', [5, 4], [2, 0]);
    for (const bad of [null, {}, {...data, contribution: [0, 0]}, {...data, known: data.contribution},
        {...data, result: [7, 4]}, {...data, magnitude: 25}, {...data, context: 'two-pulls'},
        {...data, known: [Number.MAX_SAFE_INTEGER, 1], contribution: [-1, 0]}]) expect(isAppliedVectorQuantity(bad)).toBe(false);
    expect(() => generator.generate(null as never)).toThrow();
});
