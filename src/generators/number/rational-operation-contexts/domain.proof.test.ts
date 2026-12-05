import {expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {hasCanonicalRangeWitness, createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {isRationalOperationContextProblem} from '../../../types/problem-guards/rational-operation-context.ts';
import type {SignedRational} from '../../../types/problems.ts';
import {RationalOperationContextsGenerator} from './generator.ts';

const value = ({numerator, denominator}: SignedRational): number => numerator / denominator;
const range = createCanonicalNumericRange(5);

it('exhausts the 44 signed addition frames in all three measurement contexts', () => {
    const contexts = ['temperature', 'elevation', 'balance'];
    const expected = new Set<string>();
    for (const start of [-2.5, -1.5, -0.75, -0.25, 0.25, 0.75, 1.5, 2.5]) {
        for (const change of [-1.25, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1.25]) {
            if (start + change !== 0 && (start < 0 || change < 0)) expected.add(`${start}:${change}`);
        }
    }
    expect(expected.size).toBe(44);
    const generator = new RationalOperationContextsGenerator();
    const draw = vi.spyOn(rng, 'random');
    try {
        for (const [index, context] of contexts.entries()) {
            const pairs = new Set<string>();
            for (let frame = 0; frame < 44; frame++) {
                draw.mockClear().mockReturnValueOnce((index + 0.5) / contexts.length)
                    .mockReturnValueOnce((frame + 0.5) / 44);
                const {data} = generator.generate({operation: 'addition'});
                expect(data.operation).toBe('addition');
                if (data.operation !== 'addition') throw new Error('Expected contextual addition.');
                expect(isRationalOperationContextProblem(data)).toBe(true);
                expect(data.context.kind).toBe(context);
                const [start, change, end] = [value(data.start), value(data.change), value(data.end)];
                expect(end).toBe(start + change);
                expect(hasCanonicalRangeWitness([start, change, end], range)).toBe(true);
                pairs.add(`${start}:${change}`);
                expect(draw).toHaveBeenCalledTimes(2);
            }
            expect(pairs).toEqual(expected);
        }
    } finally { draw.mockRestore(); }
});

it.each(['multiplication', 'division'] as const)('checks every exact rate and duration pair in %s', operation => {
    const contexts = ['temperature', 'elevation'];
    const rates = [-0.25, -0.5, -0.75, -1.25];
    const durations = [0.5, 1, 1.5, 2, 2.5];
    const generator = new RationalOperationContextsGenerator();
    const draw = vi.spyOn(rng, 'random');
    try {
        for (const [contextIndex, context] of contexts.entries()) {
            for (const [rateIndex, rate] of rates.entries()) {
                for (const [durationIndex, duration] of durations.entries()) {
                    draw.mockClear().mockReturnValueOnce((contextIndex + 0.5) / contexts.length)
                        .mockReturnValueOnce((rateIndex + 0.5) / rates.length)
                        .mockReturnValueOnce((durationIndex + 0.5) / durations.length);
                    const {data} = generator.generate({operation});
                    expect(data.operation).toBe(operation);
                    if (data.operation === 'addition') throw new Error('Expected a contextual rate relation.');
                    expect(isRationalOperationContextProblem(data)).toBe(true);
                    expect(data.context.kind).toBe(context);
                    expect([value(data.rate), value(data.elapsedHours), value(data.change)])
                        .toEqual([rate, duration, rate * duration]);
                    expect(hasCanonicalRangeWitness([rate, duration, rate * duration], range)).toBe(true);
                    expect(draw).toHaveBeenCalledTimes(3);
                }
            }
        }
    } finally { draw.mockRestore(); }
});
