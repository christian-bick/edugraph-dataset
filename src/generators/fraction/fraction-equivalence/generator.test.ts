import {afterEach, describe, expect, it, vi} from 'vitest';
import {Area, Scope} from 'edugraph-ts';
import * as rng from '../../../lib/random.ts';
import {FractionEquivalenceGenerator} from './generator.ts';
import {equivalentNumberProfiles as profiles} from './profiles.ts';
import {nativeEquivalentPairs} from './domain.ts';

afterEach(() => vi.restoreAllMocks());

describe('proper-fraction equivalence generation', () => {
    const generator = new FractionEquivalenceGenerator();
    it('rejects missing, inconsistent, or partial selections', () => {
        for (const config of [{}, {numberProfile: profiles[0]!.value}, {numberProfile: profiles[0]!.value, usesProportionalScaling: 1},
            ...[null, {}, {mode: 'recognition', candidateIndices: [0, 7]}].map(numberProfile => ({numberProfile, usesProportionalScaling: false}))])
            expect(() => generator.generate(config as never)).toThrow();
    });
    it('preserves every frame and its native mass for each projection and range', () => {
        const draw = vi.spyOn(rng, 'random');
        for (const mode of ['recognition', 'term-scaling', 'unit-scaling']) for (const upper of [5, 10]) {
            const emitted = new Map<number, number>();
            for (const profile of profiles.filter(item => item.value.mode === mode && item.upper === upper)) {
                for (const [position, index] of profile.value.candidateIndices.entries()) {
                    draw.mockReturnValue((position + 0.5) / profile.frames.length);
                    const result = generator.generate({numberProfile: profile.value, usesProportionalScaling: false});
                    expect(Object.keys(result)).toEqual(['data']);
                    const {first, second, scaleFactor, unitMultiplier} = result.data;
                    const frame = nativeEquivalentPairs[index]!;
                    expect(first).toEqual({numerator: frame.firstNumerator, denominator: frame.firstDenominator});
                    expect(scaleFactor).toBe(frame.scaleFactor);
                    expect(second).toEqual({numerator: first.numerator * scaleFactor, denominator: first.denominator * scaleFactor});
                    expect(unitMultiplier).toEqual({numerator: scaleFactor, denominator: scaleFactor, value: 1});
                    const expected = new Set<string>([upper === 5 ? Scope.NumbersSmaller5 : Scope.NumbersSmaller10, Scope.NonUnitFractions]);
                    if (first.numerator === 1) expected.add(Scope.UnitFractions);
                    const denominators = [first.denominator, second.denominator, ...(mode === 'unit-scaling' ? [scaleFactor] : [])];
                    for (const [d, label] of [[2, Scope.HalfFractions], [3, Scope.ThirdFractions], [4, Scope.QuarterFractions],
                        [6, Scope.SixthFractions], [8, Scope.EighthFractions]] as const) if (denominators.includes(d)) expected.add(label);
                    if (mode !== 'recognition') [Area.Multiplication, Scope.TwoOperands, Scope.IntegerNumbers].forEach(label => expected.add(label));
                    if (mode === 'unit-scaling') expected.add(Scope.ImproperFractions);
                    if (mode === 'recognition' || mode === 'unit-scaling' && first.denominator !== scaleFactor) expected.add(Scope.UnlikeDenominators);
                    if (mode === 'unit-scaling' && first.numerator === scaleFactor) expected.add(Scope.CommonNumerator);
                    expect(new Set(profile.labels)).toEqual(expected);
                    expect(emitted.has(index)).toBe(false);
                    emitted.set(index, profile.weight / profile.frames.length);
                }
            }
            const expected = upper === 5 ? [0] : [1, 2, 3, 4, 5, 6, 7];
            expect([...emitted.keys()].sort()).toEqual(expected);
            for (const mass of emitted.values()) expect(mass).toBeCloseTo(1 / expected.length, 13);
        }
    });
});
