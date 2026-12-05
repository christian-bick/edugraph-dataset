import {Scope} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {DecimalNotationGenerator} from './generator.ts';
import {decimalNotationProfiles} from './range-profile.ts';

afterEach(() => vi.restoreAllMocks());

describe('decimal notation native profile law', () => {
    it('retains the original 9 tenths and 90 hundredths with uniform mass in each projection', () => {
        const generator = new DecimalNotationGenerator();
        const draw = vi.spyOn(rng, 'random');
        for (const denominator of [10, 100]) for (const fractionRequired of [false, true]) {
            const native = Array.from({length: denominator - 1}, (_, i) => i + 1).filter(n => denominator === 10 || n % 10 !== 0);
            const observed: number[] = [];
            for (const [labels, config, weight] of decimalNotationProfiles.filter(([, value]) =>
                value.range.max === denominator && (value.numeratorGroup !== 'all') === fractionRequired)) {
                const expected = native.filter(n => !fractionRequired || (config.numeratorGroup === 'unit' ? n === 1 : n > 1));
                expect(weight / expected.length).toBeCloseTo(1 / native.length, 14);
                expected.forEach((n, i) => {
                    draw.mockReturnValueOnce(0).mockReturnValueOnce((i + 0.5) / expected.length);
                    const {value} = generator.generate({numberProfile: config}).data;
                    expect([value.numerator, value.denominator]).toEqual([n, denominator]);
                    observed.push(n);
                    expect(new Set(labels)).toEqual(new Set([
                        ...(denominator === 10 ? [Scope.NumbersSmaller10, Scope.TenthDecimals] : [Scope.NumbersSmaller100, Scope.HundredthDecimals]),
                        ...(fractionRequired ? [n === 1 ? Scope.UnitFractions : Scope.NonUnitFractions] : []),
                        ...(fractionRequired && denominator === 10 ? [Scope.TenthFractions] : [])
                    ]));
                });
            }
            expect(observed.sort((a, b) => a - b)).toEqual(native);
        }
    });
});
