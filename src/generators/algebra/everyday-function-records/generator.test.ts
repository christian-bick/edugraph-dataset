import {expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {hasCanonicalRangeWitness, createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {isEverydayFunctionRecordsProblem} from '../../../types/problem-guards/everyday-function-records.ts';
import {EverydayFunctionRecordsGenerator} from './generator.ts';

const generator = new EverydayFunctionRecordsGenerator();

it('generates every reviewed combination of context, fixed amount and increment with a single exact output per input', () => {
    const draw = vi.spyOn(rng, 'random');
    let outcomes = 0;
    try {
        for (let context = 0; context < 3; context++) {
            const fixedCount = context === 0 ? 1 : 4;
            for (let fixed = 0; fixed < fixedCount; fixed++) {
                for (let rate = 0; rate < 2; rate++) {
                    draw.mockClear().mockReturnValueOnce((context + 0.5) / 3);
                    if (context > 0) draw.mockReturnValueOnce((fixed + 0.5) / 4);
                    draw.mockReturnValueOnce((rate + 0.5) / 2);
                    const {data} = generator.generate({});
                    expect(isEverydayFunctionRecordsProblem(data)).toBe(true);
                    expect(draw).toHaveBeenCalledTimes(context === 0 ? 2 : 3);
                    expect(data.fixedAmount).toBe(context === 0 ? 0 : fixed + 1);
                    expect(data.amountPerItem).toBe((context === 0 ? 3 : 2) + rate);
                    const values = data.records.flatMap(({x, y}) => [x, y]);
                    expect(values.every(value => Number.isInteger(value) && value > 0)).toBe(true);
                    expect(hasCanonicalRangeWitness(values, createCanonicalNumericRange(20))).toBe(true);
                    outcomes++;
                }
            }
        }
    } finally { draw.mockRestore(); }
    expect(outcomes).toBe(18);
});

it('replays the exact function and rejects a missing configuration', () => {
    rng.setSeed(724);
    const first = generator.generate({});
    rng.setSeed(724);
    expect(generator.generate({})).toEqual(first);
    expect(() => generator.generate(null as never)).toThrow('Configuration object');
});
