import {Area, Scope} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as random from '../../../lib/random.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import type {SignedRationalNotation} from '../../../types/problems.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {rationalLineScales} from './domain.ts';
import {rationalLineProfiles} from './profiles.ts';
import {RationalNumberlineValuesGenerator} from './generator.ts';
import {RationalNumberlineValuesGeneratorSchema as schema} from './spec.ts';

afterEach(() => vi.restoreAllMocks());

const quantity = (notation: SignedRationalNotation): RequiredNumberQuantity => notation.kind === 'integer'
    ? {form: 'integer', value: Number(notation.numeral)} : notation.kind === 'decimal'
        ? {form: 'decimal', decimalPlaces: notation.scale, scaledInteger: notation.coefficient}
        : {form: 'fraction', numerator: notation.numerator, denominator: notation.denominator};

describe('finite canonical numberline scales', () => {
    it('partitions all old scales and proves every exact tick/point in both sign domains', () => {
        const draw = vi.spyOn(random, 'random');
        const generator = new RationalNumberlineValuesGenerator();
        let cases = 0;
        for (const numberKind of ['integer', 'fraction', 'decimal'] as const) {
            const scaleKeys = new Set<string>();
            for (const upper of [5, 10, 20]) {
                const range = createCanonicalNumericRange(upper);
                const scales = rationalLineScales(numberKind, range);
                for (const {radius, stepNumerator} of scales) {
                    const key = `${radius}/${stepNumerator}`;
                    expect(scaleKeys.has(key)).toBe(false);
                    scaleKeys.add(key);
                    const denominators = numberKind === 'integer' ? [1] : numberKind === 'fraction' ? [2, 3, 4, 6, 8] : [2, 4, 10];
                    for (const denominator of denominators)
                        for (const signDomain of ['signed', 'nonnegative'] as const)
                            for (let point = 0; point < (signDomain === 'signed' ? radius : radius + 1); point++)
                                for (const precision of [0, 1]) {
                                    const choices = rationalLineProfiles.filter(({value}) => value.numberKind === numberKind
                                        && value.signDomain === signDomain && value.upper === upper);
                                    const belongs = (row: typeof choices[number]['rows'][number]) => row.radius === radius
                                        && row.stepNumerator === stepNumerator && row.denominator === denominator
                                        && row.precision === precision + 2 && row.point === point;
                                    const matches = choices.filter(group => group.rows.some(belongs));
                                    expect(matches).toHaveLength(1);
                                    const group = matches[0]!, index = group.rows.findIndex(belongs);
                                    const before = group.rows.slice(0, index).reduce((sum, row) => sum + row.weight, 0);
                                    const mass = group.rows.reduce((sum, row) => sum + row.weight, 0);
                                    const expectedWeight = 1 / (scales.length * denominators.length * 2 * (signDomain === 'signed' ? radius : radius + 1));
                                    expect(group.rows[index]!.weight).toBeCloseTo(expectedWeight, 12);
                                    expect(group.weight * (numberKind === 'integer' ? 3 : 1)).toBeCloseTo(mass, 12);
                                    draw.mockReturnValue((before + expectedWeight / 2) / mass);
                                    const {data} = generator.generate({numberProfile: group.value});
                                    expect(data.point.tickIndex).toBe(point);
                                    const form = numberKind === 'integer' ? [Area.NumerationWithIntegers, Scope.IntegerNumbers]
                                        : numberKind === 'decimal' ? [Area.NumerationWithDecimals, Scope.DecimalNumbers]
                                            : [Area.NumerationWithFractions, Scope.FractionNumbers, Scope.ProperFractions];
                                    expect(group.labels).toEqual([...new Set([...form, Scope[`NumbersSmaller${upper}` as keyof typeof Scope],
                                        signDomain === 'signed' ? Scope.NumbersWithNegatives : Scope.NumbersWithoutNegatives,
                                        ...requiredNumberLabels([quantity(data.point.notation), quantity(data.axis.tickNotations[point]!),
                                            quantity(data.axis.stepNotation)])])].sort());
                                    expect(data.axis.step.numerator / data.axis.step.denominator).toBe(stepNumerator / denominator);
                                    const expectedTicks = Array.from({length: signDomain === 'signed' ? 2 * radius + 1 : radius + 1},
                                        (_, index) => (index - (signDomain === 'signed' ? radius : 0)) * stepNumerator / denominator);
                                    expect(data.axis.ticks.map(value => value.numerator / value.denominator)).toEqual(expectedTicks);
                                    expect(hasCanonicalRangeWitness([...expectedTicks, data.point.value.numerator / data.point.value.denominator], range)).toBe(true);
                                    cases++;
                                }
                }
            }
            expect(scaleKeys.size).toBe(numberKind === 'integer' ? 12 : 4);
        }
        expect(cases).toBe(704);
    });

    it('honors integer-only high bands through direct and planned resolution, including fallback contexts', () => {
        for (const [form, kind] of [[
            [Area.NumerationWithIntegers, Scope.IntegerNumbers], 'integer'
        ], [[Area.NumerationWithFractions, Scope.FractionNumbers, Scope.ProperFractions], 'fraction'],
        [[Area.NumerationWithDecimals, Scope.DecimalNumbers], 'decimal']] as const)
            for (const [bound, upper] of [[Scope.NumbersSmaller5, 5], [Scope.NumbersSmaller10, 10], [Scope.NumbersSmaller20, 20]] as const) {
                const labels = [...form, Scope.NumbersWithoutNegatives, bound];
                if (kind !== 'integer' && upper > 5) {
                    expect(() => extractConfig(schema, labels)).toThrow();
                    continue;
                }
                const direct = extractConfig(schema, labels);
                const planned = resolveSchemaChoices(schema, labels, {numberProfile: direct.resolvedLabels});
                expect(planned.config).toEqual(direct.config);
                expect(new Set(planned.resolvedLabels)).toEqual(new Set(direct.resolvedLabels));
                expect(direct.config.numberProfile).toMatchObject({numberKind: kind, signDomain: 'nonnegative', upper});
            }
        for (let seed = 0; seed < 64; seed++) {
            random.setSeed(seed);
            expect(extractConfig(schema, [Scope.NumbersSmaller20]).config.numberProfile!.numberKind).toBe('integer');
            expect(extractConfig(schema, [Area.NumerationWithDecimals, Scope.DecimalNumbers]).config.numberProfile!.upper).toBe(5);
        }
    });

    it('rejects malformed ranges and has no fractional high-band scales', () => {
        expect(rationalLineScales('fraction', createCanonicalNumericRange(10))).toEqual([]);
        for (const range of [null, createCanonicalNumericRange(100), createCanonicalNumericRange(10, 5),
            {...createCanonicalNumericRange(5), maximumAbove: 0}, {...createCanonicalNumericRange(5), minimumBelow: 10}])
            expect(() => rationalLineScales('integer', range as never)).toThrow();
        expect(() => rationalLineScales('irrational' as never, createCanonicalNumericRange(5))).toThrow();
        expect(() => new RationalNumberlineValuesGenerator().generate({numberProfile: {numberKind: 'fraction', signDomain: 'signed', upper: 10, partition: 0}})).toThrow(/admitted/);
    });

    it('uses only nonnegative fallback contexts while retaining explicit signed requests', () => {
        for (const bound of [Scope.NumbersSmaller5, Scope.NumbersSmaller10, Scope.NumbersSmaller20]) {
            const labels = [Area.NumerationWithIntegers, bound];
            for (const signed of [false, true]) {
                const requested = signed ? [...labels, Scope.NumbersWithNegatives] : labels;
                const domain = normalizeSchemaChoices(schema, requested, 'generator')[0]!;
                expect(domain.alternatives.length).toBeGreaterThan(0);
                for (const choice of domain.alternatives)
                    expect(choice.labels).toContain(signed ? Scope.NumbersWithNegatives : Scope.NumbersWithoutNegatives);
                expect(extractConfig(schema, requested).config.numberProfile!.signDomain).toBe(signed ? 'signed' : 'nonnegative');
            }
        }
    });
});
