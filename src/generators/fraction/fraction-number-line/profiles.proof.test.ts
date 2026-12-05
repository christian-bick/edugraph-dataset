import {Scope} from 'edugraph-ts';
import {afterEach, expect, it, vi} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as rng from '../../../lib/random.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {FractionNumberLineGenerator} from './generator.ts';
import {fractionLineProfiles} from './profiles.ts';
import {FractionNumberLineGeneratorSchema as schema} from './spec.ts';

// Each list contains the possible written numerators for one denominator in the native count band.
const bands: {kind: string; upper: number; denominators: Record<number, number[]>}[] = [
    {kind: 'unit', upper: 5, denominators: {2: [1], 3: [1], 4: [1]}},
    {kind: 'unit', upper: 10, denominators: {6: [1], 8: [1]}},
    {kind: 'nonunit', upper: 5, denominators: {3: [2], 4: [2, 3]}},
    {kind: 'nonunit', upper: 10, denominators: {6: [2, 3, 4, 5], 8: [2, 3, 4, 5, 6, 7]}},
    {kind: 'improper', upper: 5, denominators: {2: [3], 3: [4, 5], 4: [5]}},
    {kind: 'improper', upper: 10, denominators: {4: [6, 7], 6: [7, 8, 9, 10], 8: [9, 10]}},
    {kind: 'improper', upper: 20, denominators: {6: [11], 8: [11, 12, 13, 14, 15]}}
];
const bandLabels: Record<number, string> = {5: Scope.NumbersSmaller5, 10: Scope.NumbersSmaller10, 20: Scope.NumbersSmaller20};
const denominations: Record<number, string> = {2: Scope.HalfFractions, 3: Scope.ThirdFractions,
    4: Scope.QuarterFractions, 6: Scope.SixthFractions, 8: Scope.EighthFractions};

afterEach(() => vi.restoreAllMocks());

it('covers every written endpoint exactly once with its complete claims and its uniform conditional probability', () => {
    const generator = new FractionNumberLineGenerator();
    const random = vi.spyOn(rng, 'random');
    const endpoints = new Set<string>();
    expect(fractionLineProfiles).toHaveLength(17);
    for (const {kind, upper, denominators} of bands) {
        const band = fractionLineProfiles.filter(({value}) => value.kind === kind && value.range.max === upper);
        const bandSize = Object.values(denominators).flat().length;
        expect(band.map(({value}) => value.denominator)).toEqual(Object.keys(denominators).map(Number));
        expect(band.reduce((sum, p) => sum + p.mass, 0)).toBeCloseTo(1, 14);
        for (const {labels, value, mass} of band) {
            const {denominator, range} = value;
            const numerators = denominators[denominator]!;
            const resolved = resolveSchemaChoices(schema, [], {numberProfile: labels});
            expect(resolved.config.numberProfile).toEqual(value);
            expect(mass).toBe(numerators.length / bandSize);
            for (const [index, numerator] of numerators.entries()) {
                random.mockClear().mockReturnValue((index + 0.5) / numerators.length);
                const {data} = generator.generate(resolved.config);
                expect(random).toHaveBeenCalledTimes(1);
                const expected = [Scope.UnitFractions, denominations[denominator]!, bandLabels[upper]!];
                if (numerator > denominator) expected.push(Scope.ImproperFractions);
                else if (numerator > 1) expected.push(Scope.NonUnitFractions);
                expect(resolved.resolvedLabels).toEqual(expected.sort());
                expect(data).toEqual({task: 'locate-fraction', numerator, denominator,
                    wholeCount: Math.ceil(numerator / denominator),
                    steps: Array.from({length: numerator}, (_, i) => ({fromNumerator: i, toNumerator: i + 1}))});
                expect(hasCanonicalRangeWitness([0, data.wholeCount, numerator / denominator, 1 / denominator, numerator, denominator], range)).toBe(true);
                expect(mass / numerators.length).toBeCloseTo(1 / bandSize, 15);
                endpoints.add(`${numerator}/${denominator}`);
            }
        }
    }
    expect(endpoints.size).toBe(36);
});
