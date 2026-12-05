import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import type {FractionQuotientValue} from '../../../types/problems.ts';
import {greatestCommonDivisor, rational} from '../../ratio/helpers.ts';
import {divisionOperandDistribution, type DivisionGroupCountProfile, type DivisionOperandProfile, type WeightedDivisionOperands} from './operand-profiles.ts';

const cache = new Map<string, readonly WeightedDivisionOperands[]>();
export const hasSharedDivisionRange = (profile: DivisionOperandProfile, group: DivisionGroupCountProfile): boolean =>
    divisionOperandDistribution(profile, group).length > 0;

/** The prescribed model assesses complete groups and the tick counts of a last
 * fractional group. Stored frame sizes and pure notation coefficients are not
 * standalone quantities. Numbered whole positions remain actual axis values. */
export function divisionGroupMeasures(dividend: Readonly<FractionQuotientValue>, divisor: Readonly<FractionQuotientValue>) {
    const ticksPerWhole = dividend.denominator * divisor.denominator / greatestCommonDivisor(dividend.denominator, divisor.denominator);
    const dividendTicks = dividend.numerator * ticksPerWhole / dividend.denominator;
    const divisorTicks = divisor.numerator * ticksPerWhole / divisor.denominator;
    const completeGroups = Math.floor(dividendTicks / divisorTicks), remainderTicks = dividendTicks % divisorTicks;
    const coverageTicks = Math.max(ticksPerWhole, divisorTicks, Math.ceil(dividendTicks / divisorTicks) * divisorTicks);
    return {ticksPerWhole, dividendTicks, divisorTicks, completeGroups, remainderTicks,
        fractionalGroup: rational(remainderTicks, divisorTicks), coverageTicks};
}

export function commonDivisionMaximum(dividend: Readonly<FractionQuotientValue>, divisor: Readonly<FractionQuotientValue>): number {
    const {ticksPerWhole, dividendTicks, divisorTicks, completeGroups, coverageTicks, remainderTicks} = divisionGroupMeasures(dividend, divisor);
    return Math.max(dividend.numerator / dividend.denominator, divisor.numerator / divisor.denominator,
        dividendTicks / divisorTicks, completeGroups, Math.floor(coverageTicks / ticksPerWhole),
        ...(remainderTicks > 0 ? [remainderTicks, divisorTicks] : []));
}

export function divisionRangeRows(profile: DivisionOperandProfile, group: DivisionGroupCountProfile,
    range: CanonicalNumericRange): readonly WeightedDivisionOperands[] {
    if (!range || range.min !== 0 || ![5, 10, 20, 100].includes(range.max))
        throw new GeneratorValidationError('fraction-division-relations', 'Choose a supported canonical common-group range.');
    const expected = createCanonicalNumericRange(range.max);
    if (range.maximumAbove !== expected.maximumAbove || range.minimumBelow !== expected.minimumBelow)
        throw new GeneratorValidationError('fraction-division-relations', 'Division range witnesses must agree with the selected bounds.');
    if (!hasSharedDivisionRange(profile, group)) return [];
    const key = `${profile}:${group}:${range.max}`;
    const existing = cache.get(key);
    if (existing) return existing;
    const rows = divisionOperandDistribution(profile, group).filter(row => {
        const maximum = commonDivisionMaximum(row.dividend, row.divisor);
        return maximum <= range.max && maximum > range.maximumAbove;
    });
    cache.set(key, rows);
    return rows;
}

export function sampleDivisionRows(rows: readonly WeightedDivisionOperands[], draw: () => number): {dividend: FractionQuotientValue; divisor: FractionQuotientValue} {
    if (!rows.length) throw new GeneratorValidationError('fraction-division-relations', 'No source operands support this shared model range.');
    let remaining = draw() * rows.reduce((sum, row) => sum + row.weight, 0);
    const selected = rows.find(row => (remaining -= row.weight) < 0) ?? rows[rows.length - 1]!;
    return {dividend: {...selected.dividend}, divisor: {...selected.divisor}};
}
