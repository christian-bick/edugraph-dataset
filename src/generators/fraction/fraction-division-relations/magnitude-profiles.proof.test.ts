import {afterEach, describe, expect, it, vi} from 'vitest';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import * as rng from '../../../lib/random.ts';
import {FractionDivisionRelationsGenerator} from './generator.ts';
import {commonDivisionMaximum, divisionRangeRows} from './numeric-domain.ts';
import {divisionOperandDistribution} from './operand-profiles.ts';

afterEach(() => vi.restoreAllMocks());

const denominators = [2, 3, 4, 6];
const roles = ['fraction-by-fraction', 'fraction-by-integer', 'integer-by-fraction'] as const;
const ranges = [5, 10, 20, 100].map(upper => createCanonicalNumericRange(upper));
const counts = {
    'fraction-by-fraction': {proper: 900, improper: 2940, zeroDividends: 240},
    'fraction-by-integer': {proper: 60, improper: 196, zeroDividends: 16},
    'integer-by-fraction': {proper: 55, improper: 245, zeroDividends: 60}
};

describe.each(roles)('complete finite division support for %s', role => {
    it('partitions every operand pair by magnitude, complete groups and range with its conditional draw weight', () => {
        const classifyDividend = role !== 'integer-by-fraction';
        const firstDenominators = classifyDividend ? denominators : [1];
        const secondDenominators = role === 'fraction-by-integer' ? [1] : denominators;
        const generator = new FractionDivisionRelationsGenerator();
        const random = vi.spyOn(rng, 'random');
        const seen = new Set<string>();
        let probabilityMass = 0, zeroDividends = 0, positiveSubunitQuotients = 0, positiveExactQuotients = 0;
        for (const magnitude of ['proper', 'improper'] as const) {
            let magnitudeCount = 0;
            const profile = `${role}-${magnitude}` as const;
            for (const group of ['zero', 'positive'] as const) {
                const distribution = divisionOperandDistribution(profile, group);
                expect(distribution.length === 0).toBe(profile === 'fraction-by-integer-proper' && group === 'positive');
                // Every candidate must occur in exactly one range, and every interval must reach that candidate.
                const partition = new Set<typeof distribution[number]>();
                for (const range of ranges) {
                    const rows = divisionRangeRows(profile, group, range);
                    const total = rows.reduce((sum, row) => sum + row.weight, 0);
                    let before = 0;
                    for (const row of rows) {
                        const {dividend, divisor, weight} = row;
                        const {numerator: a, denominator: b} = dividend, {numerator: c, denominator: d} = divisor;
                        expect(firstDenominators).toContain(b);
                        expect(secondDenominators).toContain(d);
                        expect(Number.isInteger(a) && a >= 0 && a <= 4 * b).toBe(true);
                        expect(Number.isInteger(c) && c >= 1 && c <= 4 * d).toBe(true);
                        expect(classifyDividend ? a < b : c < d).toBe(magnitude === 'proper');
                        expect(a * d < c * b).toBe(group === 'zero');
                        const maximum = commonDivisionMaximum(dividend, divisor);
                        expect(maximum > range.maximumAbove && maximum <= range.max).toBe(true);
                        // Denominators are uniform per role, then each expressed numerator is uniform.
                        expect(weight).toBeCloseTo(1 / firstDenominators.length / secondDenominators.length / (4 * b + 1) / (4 * d), 16);
                        const pair = `${a}/${b}:${c}/${d}`;
                        expect(seen.has(pair)).toBe(false);
                        seen.add(pair);
                        partition.add(row);
                        probabilityMass += weight;
                        magnitudeCount++;
                        const draw = (before + weight / 2) / total;
                        before += weight;
                        random.mockReset().mockReturnValueOnce(draw).mockReturnValueOnce(0);
                        const data = generator.generate({range, operandProfile: profile, groupCountProfile: group,
                            withEquation: false, withMultiplication: false}).data;
                        expect(data.dividend).toEqual(dividend);
                        expect(data.divisor).toEqual(divisor);
                        expect(data.model.completeGroups === 0).toBe(group === 'zero');
                        expect(random).toHaveBeenCalledTimes(2);
                        if (a === 0) zeroDividends++;
                        if (a > 0 && group === 'zero') positiveSubunitQuotients++;
                        if (data.model.remainderTicks === 0 && data.model.completeGroups > 0) positiveExactQuotients++;
                    }
                }
                expect(partition).toEqual(new Set(distribution));
            }
            expect(magnitudeCount).toBe(counts[role][magnitude]);
        }
        expect(probabilityMass).toBeCloseTo(1, 12);
        expect(zeroDividends).toBe(counts[role].zeroDividends);
        expect(positiveSubunitQuotients).toBeGreaterThan(0);
        expect(positiveExactQuotients).toBeGreaterThan(0);
    });
});
