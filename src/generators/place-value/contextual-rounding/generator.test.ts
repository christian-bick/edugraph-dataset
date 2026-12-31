import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {contextualRoundingOptions, isContextualRoundingProblem, roundContextualQuantity} from '../../../types/problem-guards/contextual-rounding.ts';
import {ContextualRoundingGenerator} from './generator.ts';

const generator = new ContextualRoundingGenerator();

it('draws and replays cases where either place is the coarsest adequate choice', () => {
    const range = createCanonicalNumericRange(1_000);
    const seen = new Set<number>();
    for (let seed = 0; seed < 150; seed++) {
        setSeed(seed);
        const first = generator.generate({profile: 'integer'});
        setSeed(seed);
        expect(generator.generate({profile: 'integer'})).toEqual(first);
        expect(isContextualRoundingProblem(first.data)).toBe(true);
        const options = contextualRoundingOptions(first.data);
        expect(options[0]?.adequate).toBe(true);
        expect(options[0]?.roundedQuantity).not.toBe(options[1]?.roundedQuantity);
        const values = [first.data.quantity, first.data.tolerance, ...options.flatMap(({place, roundedQuantity, error}) =>
            [place, roundedQuantity, error])];
        expect(values.every(value => Number.isSafeInteger(value) && value > 0)).toBe(true);
        expect(hasCanonicalRangeWitness(values, range)).toBe(true);
        seen.add(options.findLast(({adequate}) => adequate)!.place);
    }
    expect(seen).toEqual(new Set([10, 100]));
});

it('requires a supported precision profile', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'fraction' as 'integer'})).toThrow(GeneratorValidationError);
});

it('draws exact decimal cases where the hundredth or the tenth is the coarsest adequate place', () => {
    const range = createCanonicalNumericRange(1_000);
    const selected = new Set<number>();
    const amounts = new Set<number>();
    for (let seed = 0; seed < 180; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'decimal'});
        setSeed(seed);
        expect(generator.generate({profile: 'decimal'}).data).toEqual(data);
        expect(data.unitsPerWhole).toBe(1000);
        expect(data.places).toEqual([10, 100]);
        expect(data.quantity % data.unitsPerWhole).toBeGreaterThan(0);
        expect(isContextualRoundingProblem(data)).toBe(true);
        const [fine, coarse] = contextualRoundingOptions(data);
        expect(fine?.adequate).toBe(true);
        expect(fine?.roundedQuantity).not.toBe(coarse?.roundedQuantity);
        expect(Math.abs(data.quantity - roundContextualQuantity(data.quantity, 1000))).toBeGreaterThan(data.tolerance);
        const values = [data.quantity, data.tolerance, ...[fine!, coarse!].flatMap(({place, roundedQuantity, error}) =>
            [place, roundedQuantity, error])];
        expect(values.every(value => Number.isSafeInteger(value) && value > 0)).toBe(true);
        expect(hasCanonicalRangeWitness(values.map(value => value / data.unitsPerWhole), range)).toBe(true);
        selected.add(coarse?.adequate ? coarse.place : fine!.place);
        amounts.add(data.quantity);
    }
    expect(selected).toEqual(new Set([10, 100]));
    expect(amounts.size).toBeGreaterThan(100);
});
