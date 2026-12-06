import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isRationalDecimalExpansionProblem} from '../../../types/problem-guards/rational-decimal-expansion.ts';
import {RationalDecimalExpansionsGenerator} from './generator.ts';
import {buildFractionConversion, fractionConversionPairs} from './domain.ts';

it('requires a valid mathematical facet and sign profile', () => {
    const generator = new RationalDecimalExpansionsGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({facet: 'decimal-behavior'})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({facet: 'decimal-behavior', sign: 0 as never})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({facet: 'integer-division' as never, sign: 1})).toThrow(GeneratorValidationError);
});

it('provides an exact shift-and-subtract witness for pure, prefixed and multidigit repeats in either sign', () => {
    const coverage = new Set<string>();
    for (const pair of fractionConversionPairs) {
        for (const sign of [-1, 1] as const) {
            const data = buildFractionConversion(pair, sign);
            expect(isRationalDecimalExpansionProblem(data)).toBe(true);
            const {fractionalStart, cycleLength} = data.recurring.end;
            coverage.add(fractionalStart === 0 ? 'pure' : 'prefixed');
            if (cycleLength > 1) coverage.add('multidigit');
            for (const kind of ['terminating', 'recurring'] as const) {
                const witness = data.conversion![kind];
                const fraction = data[kind].fraction;
                const hundredths = Math.round(Number(witness.numeratorBeforeReduction) * 100);
                expect(hundredths * fraction.denominator)
                    .toBe(100 * fraction.numerator * witness.denominatorBeforeReduction);
                expect(witness.multiplier).toBeLessThanOrEqual(100);
                expect(Math.sign(fraction.numerator)).toBe(sign);
            }
        }
    }
    expect(coverage).toEqual(new Set(['pure', 'prefixed', 'multidigit']));
    expect(new RationalDecimalExpansionsGenerator().generate({facet: 'fraction-conversion', sign: 1}).data.conversion)
        .toBeDefined();
});

it('replays each facet and sign with one expansion of each kind', () => {
    const generator = new RationalDecimalExpansionsGenerator();
    for (const facet of ['long-division', 'decimal-behavior'] as const) {
        for (const sign of [-1, 1] as const) {
            setSeed(70);
            const first = generator.generate({facet, sign});
            expect(isRationalDecimalExpansionProblem(first.data)).toBe(true);
            expect(first.data.terminating.end.kind).toBe('terminating');
            expect(first.data.recurring.end.kind).toBe('recurring');
            expect(Math.sign(first.data.terminating.fraction.numerator)).toBe(sign);
            expect(Math.sign(first.data.recurring.fraction.numerator)).toBe(sign);
            setSeed(70);
            expect(generator.generate({facet, sign})).toEqual(first);
        }
    }
});
