import {Scope} from 'edugraph-ts';
import {rateDomains, RationalOperationContextsGeneratorSchema as schema} from './spec.ts';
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

it('preserves all 40 rate and duration draws in each operation and labels division before sampling', () => {
    const generator = new RationalOperationContextsGenerator();
    const draw = vi.spyOn(rng, 'random');
    const seen = {multiplication: new Set<string>(), division: new Set<string>()};
    try {
        for (const labels of schema.operation[2]) {
            const operation = schema.operation[1]([...labels])!;
            if (operation === 'addition') continue;
            const size = rateDomains[operation].length;
            for (const [i, context] of ['temperature', 'elevation'].entries()) for (let j = 0; j < size; j++) {
                draw.mockReturnValueOnce((i + 0.5) / 2).mockReturnValueOnce((j + 0.5) / size);
                const {data} = generator.generate({operation});
                if (data.operation === 'addition') throw new Error('Expected contextual rate.');
                expect(isRationalOperationContextProblem(data)).toBe(true);
                expect(data.context.kind).toBe(context);
                const [rate, duration, change] = [value(data.rate), value(data.elapsedHours), value(data.change)];
                expect(change).toBe(rate * duration);
                expect(hasCanonicalRangeWitness([rate, duration, change], range)).toBe(true);
                seen[data.operation].add([context, rate, duration].join(':'));
                if (data.operation === 'division') {
                    expect(labels).toContain(Number.isInteger(change) ? Scope.IntegerDividend : Scope.DecimalDividend);
                    expect(labels).toContain(Number.isInteger(duration) ? Scope.IntegerDivisor : Scope.DecimalDivisor);
                    expect(labels.includes(Scope.SingleDigitDividend as never)).toBe(Number.isInteger(change));
                    expect(labels.includes(Scope.SingleDigitDivisor as never)).toBe(Number.isInteger(duration));
                    expect(labels.includes(Scope.SingleDigitSmallestOperand as never)).toBe(Number.isInteger(change));
                    expect(labels.includes(Scope.SingleDigitLargestOperand as never)).toBe(Number.isInteger(change));
                } else expect(labels).toHaveLength(1);
            }
        }
        expect(seen.division.size).toBe(40);
        expect(seen.division).toEqual(seen.multiplication);
    } finally { draw.mockRestore(); }
});
