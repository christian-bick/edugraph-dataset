import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {setSeed} from '../../../lib/random.ts';
import {MeasurementBenchmarksGenerator} from './generator.ts';

it.each(['m', 'min', 'kg', 'L'] as const)('uses honest representative and plausibility ranges in %s', unit => {
    const generator = new MeasurementBenchmarksGenerator();
    const kinds = new Set<boolean>();
    const contexts = new Set<string>();
    const range = createCanonicalNumericRange(unit === 'min' ? 100 : 20);
    for (let seed = 0; seed < 80; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({unit});
        expect(data.alternatives.filter(({low, high}) => low <= 1 && high >= 1)).toEqual([data.representative]);
        expect(data.representative.name).not.toMatch(/sold by the|one-minute|one-litre measuring jug/i);
        const alternatives = data.alternatives.flatMap(({low, high}) => [low, high]);
        expect(hasCanonicalRangeWitness([1, ...alternatives], range)).toBe(true);
        expect(alternatives.some(value => !Number.isInteger(value))).toBe(true);
        const {context, reference, factor, lower, upper, claimed} = data.comparison;
        expect(lower).toBeCloseTo(reference.low * factor, 8);
        expect(upper).toBeCloseTo(reference.high * factor, 8);
        expect(Number.isInteger(claimed)).toBe(false);
        expect(claimed).toBeGreaterThan(range.maximumAbove);
        expect(hasCanonicalRangeWitness([reference.low, reference.high, factor, lower, upper, claimed], range)).toBe(true);
        contexts.add(context);
        kinds.add(claimed >= lower && claimed <= upper);
    }
    expect(contexts.size).toBe(2);
    expect(kinds).toEqual(new Set([true, false]));
});

it('rejects an empty configuration', () => {
    expect(() => new MeasurementBenchmarksGenerator().generate({})).toThrow('Required field "unit" is missing.');
});
