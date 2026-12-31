import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {contextualRoundingOptions, isContextualRoundingProblem} from '../../../types/problem-guards/contextual-rounding.ts';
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
    expect(() => generator.generate({profile: 'decimal' as 'integer'})).toThrow(GeneratorValidationError);
});
