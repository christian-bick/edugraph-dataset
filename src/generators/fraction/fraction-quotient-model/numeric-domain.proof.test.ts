import {afterEach, describe, expect, it, vi} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as randomModule from '../../../lib/random.ts';
import {FractionQuotientModelGenerator} from './generator.ts';
import {quotientRangePairs} from './numeric-domain.ts';
import {quotientNumberProfiles} from './number-profiles.ts';
import {Scope} from 'edugraph-ts';

afterEach(() => vi.restoreAllMocks());
const bounds = [5, 10, 20, 100];
const domains = [
    ['notation', 'proper', [10, 5, 0, 0]], ['notation', 'improper', [10, 5, 0, 0]],
    ['whole-sharing', 'zero', [5, 1, 0, 0]], ['whole-sharing', 'nonzero', [25, 11, 0, 0]],
    ['unit-divisor', 'zero', [5, 0, 0, 0]], ['unit-divisor', 'nonzero', [5, 8, 11, 6]]
] as const;

describe('fraction quotient finite canonical pairs', () => {
    it('partitions all107 original role/numeric pairs without changing their uniform conditional law', () => {
        let count = 0;
        for (const [role, profile, expectedCounts] of domains) {
            const seen = new Set<string>();
            for (const [index, upper] of bounds.entries()) {
                const range = createCanonicalNumericRange(upper), pairs = quotientRangePairs(role, profile, range);
                expect(pairs).toHaveLength(expectedCounts[index]!);
                for (const [a, b] of pairs) {
                    const key = `${a}:${b}`;
                    expect(seen.has(key)).toBe(false); seen.add(key);
                    expect(a >= (profile === 'zero' ? 0 : 1) && a <= (profile === 'zero' ? 0 : 6)).toBe(true);
                    expect(b >= (role === 'whole-sharing' ? 1 : 2) && b <= 6).toBe(true);
                    if (role === 'notation') expect(a < b).toBe(profile === 'proper');
                    const originalCount = expectedCounts.reduce<number>((sum, n) => sum + n, 0);
                    expect((1 / originalCount) / (pairs.length / originalCount)).toBeCloseTo(1 / pairs.length, 14);
                    count++;
                }
            }
            // Independent original nested-draw domains establish completeness.
            for (let a = profile === 'zero' ? 0 : 1; a <= (profile === 'zero' ? 0 : 6); a++)
                for (let b = role === 'whole-sharing' ? 1 : 2; b <= 6; b++) {
                    if (role === 'notation' && (a < b) !== (profile === 'proper')) continue;
                    expect(seen.delete(`${a}:${b}`)).toBe(true);
                }
            expect(seen.size).toBe(0);
        }
        expect(count).toBe(107);
    });

    it('reaches all177 settled original relation pairs and both material variants through production', () => {
        const generator = new FractionQuotientModelGenerator(), draw = vi.spyOn(randomModule, 'random');
        let count = 0;
        for (const [role, profile] of domains) for (const upper of bounds) {
            const range = createCanonicalNumericRange(upper), pairs = quotientRangePairs(role, profile, range);
            const relations = role === 'notation' ? ['fraction-as-quotient'] as const : role === 'whole-sharing'
                ? ['whole-sharing-equation'] as const : ['unit-divisor-basic', 'unit-divisor-inverse', 'unit-divisor-equation'] as const;
            for (const relation of relations) for (const [a, b] of pairs) for (const material of [0.25, 0.75]) {
                const profiles = quotientNumberProfiles.filter(({value}) => value.relation === relation && value.upper === upper
                    && value.numericProfile === profile && value.pairs.some(pair => pair[0] === a && pair[1] === b));
                expect(profiles).toHaveLength(1);
                const [{value: numberProfile, labels, mass}] = profiles as [typeof profiles[number]];
                expect(mass / numberProfile.pairs.length).toBeCloseTo(1 / pairs.length, 14);
                const denominator = new Map([[2, Scope.HalfFractions], [3, Scope.ThirdFractions], [4, Scope.QuarterFractions], [6, Scope.SixthFractions]]);
                expect(labels.filter(label => [...denominator.values()].includes(label as never))).toEqual(b === 5 || b === 1 ? [] : [denominator.get(b)]);
                const index = numberProfile.pairs.findIndex(pair => pair[0] === a && pair[1] === b);
                const inputs = [(index + 0.5) / numberProfile.pairs.length, material];
                draw.mockReset().mockImplementation(() => inputs.shift()!);
                const data = generator.generate({numberProfile}).data;
                expect(data.dividend).toEqual({numerator: a, denominator: 1});
                expect(data.divisor).toEqual(role === 'unit-divisor' ? {numerator: 1, denominator: b} : {numerator: b, denominator: 1});
                expect(data.story.material).toBe(material < 0.5 ? 'ribbon' : 'rope');
                const values = [data.dividend.numerator / data.dividend.denominator,
                    data.divisor.numerator / data.divisor.denominator, data.quotient.numerator / data.quotient.denominator];
                // Whole-sharing has a recipient count; unit-divisor tasks have
                // an actual quotient/group count. No latent totalParts is used.
                if (role !== 'unit-divisor') values.push(a, b, 1);
                expect(hasCanonicalRangeWitness(values, range)).toBe(true);
                expect(inputs).toEqual([]); count++;
            }
        }
        expect(count).toBe(354);
    });

    it('rejects malformed or empty canonical profiles before any draw', () => {
        const generator = new FractionQuotientModelGenerator(), draw = vi.spyOn(randomModule, 'random');
        const valid = quotientNumberProfiles.find(({value}) => value.relation === 'unit-divisor-basic'
            && value.numericProfile === 'zero')!.value;
        for (const numberProfile of [undefined, {...valid, upper: 10}, {...valid, pairs: []},
            {...valid, pairs: [[0, 9]]} as typeof valid])
            expect(() => generator.generate({numberProfile})).toThrow();
        expect(() => quotientRangePairs('notation', 'zero', createCanonicalNumericRange(5))).toThrow();
        expect(draw).not.toHaveBeenCalled();
    });
});
