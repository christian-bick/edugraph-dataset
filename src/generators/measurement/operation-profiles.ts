import {Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../lib/canonical-range-labels.ts';
import {hasCanonicalRangeWitness} from '../../lib/canonical-numeric-range.ts';
import type {RatioRational} from '../../types/problems.ts';

/** Partition equally likely input tuples before sampling, retaining duplicate paths. */
export function measurementProfiles<T>(rows: readonly T[], claims: (row: T) => string[]) {
    const groups = new Map<string, {labels: string[]; rows: T[]}>();
    for (const row of rows) {
        const labels = [...new Set(claims(row))].sort();
        const key = labels.join('|');
        const group = groups.get(key) ?? {labels, rows: []};
        group.rows.push(row);
        groups.set(key, group);
    }
    return [...groups.values()];
}

export function measurementRange(...quantities: number[]): string[] {
    const profile = canonicalRangeProfiles.find(({range}) => hasCanonicalRangeWitness(quantities, range));
    if (!profile) throw new RangeError('No canonical range for these measurements.');
    return profile.labels;
}

const dividendWidths = [Scope.SingleDigitDividend, Scope.TwoDigitDividend, Scope.ThreeDigitDividend, Scope.FourDigitDividend];
const divisorWidths = [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor, Scope.ThreeDigitDivisor];

/** Coefficients in a quotient of measurements are whole numbers or reduced fractions. */
export function measurementDivision(left: number | RatioRational, right: number | RatioRational): string[] {
    const integer = (input: number | RatioRational) => typeof input === 'number' ? input
        : input.denominator === 1 ? input.numerator : undefined;
    const dividend = integer(left), divisor = integer(right);
    return [
        ...(dividend === undefined ? [Scope.FractionDividend] : [Scope.IntegerDividend,
            dividendWidths[String(Math.abs(dividend)).length - 1] ?? Scope.MultipleDigitDividend]),
        ...(divisor === undefined ? [Scope.FractionDivisor] : [Scope.IntegerDivisor,
            divisorWidths[String(Math.abs(divisor)).length - 1] ?? Scope.MultipleDigitDivisor])
    ];
}
