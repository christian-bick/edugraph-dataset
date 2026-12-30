import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {STANDARD_DECIMAL_DIVISION_UPPERS, standardDecimalDivisionCases} from './domain.ts';
import {coefficientAt, decimalDivisionProfiles, divisionRoleCases} from './role-profiles.ts';

it('partitions every original coefficient row by written roles without changing its total mass', () => {
    for (const upper of STANDARD_DECIMAL_DIVISION_UPPERS) {
        const profiles = decimalDivisionProfiles.filter(({value}) => value.max === upper);
        expect(profiles.reduce((sum, group) => sum + group.weight, 0)).toBeCloseTo(1, 12);
        const original = standardDecimalDivisionCases(createCanonicalNumericRange(upper));
        const mass = new Map(original.map(row => [row, 0]));
        for (const {value, labels} of profiles) {
            expect(labels).toContain(value.dividendDigits ? Scope.IntegerDividend : Scope.DecimalDividend);
            expect(labels).toContain(value.divisorDigits ? Scope.IntegerDivisor : Scope.DecimalDivisor);
            expect(value.dividendDigits && value.divisorDigits).toBeNull();
            for (const row of divisionRoleCases(value)) {
                const {source} = row;
                mass.set(source, mass.get(source)! + row.weight);
                if (source.first % source.step) throw new Error('Unaligned quotient coefficient progression.');
                for (const part of [0, 0.5, 1 - Number.EPSILON]) {
                    const coefficient = coefficientAt(row, part);
                    if (coefficient < source.first || coefficient > source.last || (coefficient - source.first) % source.step)
                        throw new Error('Selected coefficient outside its source progression.');
                    if (value.dividendDigits) {
                        const amount = coefficient * source.divisorCoefficient / 10 ** (source.divisorScale + source.quotientScale);
                        if (!Number.isInteger(amount) || Math.min(5, String(amount).length) !== value.dividendDigits)
                            throw new Error('Incorrect original integer dividend width.');
                    }
                }
            }
        }
        expect(Math.max(...original.map(row => Math.abs(mass.get(row)! / row.weight - 1)))).toBeLessThan(1e-12);
    }
});
