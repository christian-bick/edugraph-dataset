import {expect, it, vi} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as rng from '../../../lib/random.ts';
import {isMultistepPercentProblem} from '../../../types/problem-guards/multistep-percent.ts';
import type {MultistepPercentRelation, RatioRational} from '../../../types/problems.ts';
import {MultistepPercentRelationsGenerator} from './generator.ts';

const range = createCanonicalNumericRange(100);
const bases = [4_000, 5_000, 6_000];
const drawAt = (index: number, length: number) => (index + 0.5) / length;
const valueOf = (value: RatioRational) => value.numerator / value.denominator;
const hundredths = (value: RatioRational) => 100 * valueOf(value);
const numericValues = (rate: MultistepPercentRelation) => [rate.base, rate.factor, rate.percent, rate.amount].map(valueOf);

function expectRelation(rate: MultistepPercentRelation, base: number, amount: number) {
    expect(rate.base.numerator * 100).toBe(base * rate.base.denominator);
    expect(rate.amount.numerator * 100).toBe(amount * rate.amount.denominator);
    expect(rate.factor.numerator * base).toBe(amount * rate.factor.denominator);
    expect(rate.percent.numerator * base).toBe(amount * rate.percent.denominator * 100);
}

it('preserves the base, operation and exact cents across all 48 linked-adjustment frames', () => {
    const cases = [
        ['markdown-tax', 'decrease', [10, 20], 'increase', [4, 8], 90, 110],
        ['markup-discount', 'increase', [20, 30], 'decrease', [10, 25], 110, 90],
        ['gratuity-fee', 'increase', [15, 20], 'increase', [2, 4], 110, 110],
        ['commission-fee', 'retain', [10, 20], 'decrease', [5, 10], 0, 90]
    ] as const;
    const generator = new MultistepPercentRelationsGenerator();
    const draw = vi.spyOn(rng, 'random');
    let count = 0;
    try {
        for (const [index, [context, firstOperation, firstRates, secondOperation, secondRates, firstDirection, secondDirection]] of cases.entries()) {
            for (const [baseIndex, base] of bases.entries()) for (const [firstIndex, firstPercent] of firstRates.entries()) {
                for (const [secondIndex, secondPercent] of secondRates.entries()) {
                    draw.mockClear().mockReturnValueOnce(drawAt(index, 5))
                        .mockReturnValueOnce(drawAt(baseIndex, bases.length))
                        .mockReturnValueOnce(drawAt(firstIndex, firstRates.length))
                        .mockReturnValueOnce(drawAt(secondIndex, secondRates.length));
                    const {data} = generator.generate({profile: 'apply-rate'});
                    if (data.kind !== 'linked-percent-adjustments') throw Error('Expected linked adjustments.');
                    expect(isMultistepPercentProblem(data)).toBe(true);
                    expect(draw).toHaveBeenCalledTimes(4);
                    expect([data.context, data.first.operation, data.second.operation]).toEqual([context, firstOperation, secondOperation]);
                    const firstAmount = base * firstPercent / 100;
                    const secondBase = firstDirection === 0 ? firstAmount : base + (firstDirection - 100) * firstAmount / 10;
                    const secondAmount = secondBase * secondPercent / 100;
                    const final = secondBase + (secondDirection - 100) * secondAmount / 10;
                    expectRelation(data.first.rate, base, firstAmount);
                    expect(hundredths(data.first.result)).toBeCloseTo(secondBase, 10);
                    expectRelation(data.second.rate, secondBase, secondAmount);
                    expect(hundredths(data.second.result)).toBeCloseTo(final, 10);
                    expect(hasCanonicalRangeWitness([
                        ...numericValues(data.first.rate), ...numericValues(data.second.rate),
                        valueOf(data.second.result), 100
                    ], range)).toBe(true);
                    count++;
                }
            }
        }
        expect(count).toBe(48);
    } finally {
        draw.mockRestore();
    }
});

it('keeps the original principal in all 18 simple-interest frames', () => {
    const generator = new MultistepPercentRelationsGenerator();
    const draw = vi.spyOn(rng, 'random');
    const annualRates = [3, 5, 8];
    const terms = [2, 3];
    try {
        for (const [index, base] of bases.entries()) for (const [annualIndex, percent] of annualRates.entries()) {
            for (const [termIndex, years] of terms.entries()) {
                draw.mockClear().mockReturnValueOnce(drawAt(4, 5)).mockReturnValueOnce(drawAt(index, bases.length))
                    .mockReturnValueOnce(drawAt(annualIndex, annualRates.length)).mockReturnValueOnce(drawAt(termIndex, terms.length));
                const {data} = generator.generate({profile: 'apply-rate'});
                if (data.kind !== 'simple-interest') throw Error('Expected simple interest.');
                expect(draw).toHaveBeenCalledTimes(4);
                expect(isMultistepPercentProblem(data)).toBe(true);
                const annual = base * percent / 100;
                expectRelation(data.annual, base, annual);
                expect(data.years).toBe(years);
                expect(data.totalInterest.numerator * 100).toBe(annual * years * data.totalInterest.denominator);
                expect(data.finalBalance.numerator * 100).toBe((base + annual * years) * data.finalBalance.denominator);
                expect(hasCanonicalRangeWitness([...numericValues(data.annual), years, valueOf(data.totalInterest), valueOf(data.finalBalance), 100], range)).toBe(true);
            }
        }
    } finally {
        draw.mockRestore();
    }
});

it('uses the original or accepted denominator and covers both directions in all 36 comparison frames', () => {
    const generator = new MultistepPercentRelationsGenerator();
    const draw = vi.spyOn(rng, 'random');
    const originalAmounts = [2_400, 4_000, 6_000];
    const percents = [5, 12.5, 15];
    try {
        for (const kind of ['percent-change', 'percent-error'] as const) {
            for (const [baseIndex, reference] of originalAmounts.entries()) for (const [percentIndex, percent] of percents.entries()) {
                for (const [directionIndex, direction] of ['above', 'below'].entries()) {
                    draw.mockClear().mockReturnValueOnce(drawAt(baseIndex, originalAmounts.length))
                        .mockReturnValueOnce(drawAt(percentIndex, percents.length)).mockReturnValueOnce(drawAt(directionIndex, 2));
                    const {data} = generator.generate({profile: kind});
                    if (data.kind !== kind) throw Error('Expected the requested rate determination.');
                    expect(draw).toHaveBeenCalledTimes(3);
                    expect(isMultistepPercentProblem(data)).toBe(true);
                    const gap = reference * percent / 100;
                    const observed = directionIndex === 0 ? reference + gap : reference - gap;
                    expect(data.comparison).toBe(direction);
                    expect(data.unit).toBe(kind === 'percent-error' ? 'meters' : 'dollars');
                    expect(data.observed.numerator * 100).toBe(observed * data.observed.denominator);
                    expectRelation(data.rate, reference, gap);
                    expect(hasCanonicalRangeWitness([...numericValues(data.rate), valueOf(data.observed), 100], range)).toBe(true);
                }
            }
        }
    } finally {
        draw.mockRestore();
    }
});
