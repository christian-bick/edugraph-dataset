import {Area, Scope} from 'edugraph-ts';
import {afterEach, expect, it, vi} from 'vitest';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import * as rng from '../../../lib/random.ts';
import {FractionDivisionRelationsGenerator} from './generator.ts';
import {expectedDivisionClaims} from './number-profile-fixtures.ts';
import {divisionNumberProfiles} from './number-profiles.ts';
import {divisionRangeRows} from './numeric-domain.ts';

const bounds: Record<number, string> = {5: Scope.NumbersSmaller5, 10: Scope.NumbersSmaller10, 20: Scope.NumbersSmaller20, 100: Scope.NumbersSmaller100};
afterEach(() => vi.restoreAllMocks());

it('preserves every written operand pair and its native probability with and without the unreduced product witness', () => {
    const generator = new FractionDivisionRelationsGenerator();
    const draw = vi.spyOn(rng, 'random');
    const seen = new Set<string>();
    const cells = new Map<string, number>();
    for (const {value, labels, mass, commonDenominator} of divisionNumberProfiles) {
        const {operandProfile, groupCountProfile, range, withMultiplication} = value;
        const rows = divisionRangeRows(operandProfile, groupCountProfile, range);
        const total = rows.reduce((sum, row) => sum + row.weight, 0);
        const selected = value.candidateIndices.map(index => rows[index]!);
        const weight = selected.reduce((sum, row) => sum + row.weight, 0);
        const cell = `${operandProfile}:${groupCountProfile}:${range.max}:${withMultiplication}`;
        cells.set(cell, (cells.get(cell) ?? 0) + mass);
        expect(mass).toBeCloseTo(weight / total, 15);
        let before = 0;
        for (const row of selected) {
            const key = JSON.stringify([cell, row.dividend, row.divisor]);
            expect(seen.has(key)).toBe(false);
            seen.add(key);
            draw.mockReset().mockReturnValueOnce((before + row.weight / 2) / weight).mockReturnValueOnce(0);
            before += row.weight;
            const data = generator.generate({numberProfile: value, withEquation: false}).data;
            expect([data.dividend, data.divisor]).toEqual([row.dividend, row.divisor]);
            expect(mass * row.weight / weight).toBeCloseTo(row.weight / total, 15);
            expect(commonDenominator).toBe(data.dividend.denominator > 1 && data.dividend.denominator === data.divisor.denominator);
            const expected = [...expectedDivisionClaims(data), bounds[range.max]!,
                data.model.completeGroups === 0 ? Scope.NumbersWithZero : Scope.NumbersWithoutZero,
                data.dividend.denominator === 1 ? Scope.IntegerDividend : Scope.FractionDividend,
                data.divisor.denominator === 1 ? Scope.IntegerDivisor : Scope.FractionDivisor,
                ...(withMultiplication ? [Area.Multiplication] : [])];
            expect(finalizeAnnotationLabels(labels)).toEqual(expected.sort());
        }
    }
    expect(seen.size).toBe(2 * 4396);
    expect(cells.size).toBe(2 * 38);
    for (const mass of cells.values()) expect(mass).toBeCloseTo(1, 13);
});
