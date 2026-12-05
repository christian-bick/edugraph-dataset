import {Scope} from 'edugraph-ts';
import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';
import type {DecimalDivisionPlace, DecimalDivisionStep} from '../../../types/problems.ts';

const PLACES: readonly DecimalDivisionPlace[] = [
    'ones', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths'
];

export const divisionSteps = (
    dividendInHundredths: number,
    divisorInHundredths: number
): DecimalDivisionStep[] => {
    const steps: DecimalDivisionStep[] = [];
    let remainder = dividendInHundredths;
    for (const place of PLACES) {
        const partialDividend = steps.length === 0 ? remainder : remainder * 10;
        const quotientDigit = Math.floor(partialDividend / divisorInHundredths);
        const subtrahend = divisorInHundredths * quotientDigit;
        remainder = partialDividend - subtrahend;
        steps.push({place, partialDividend, quotientDigit, subtrahend, remainder});
        if (remainder === 0) break;
    }
    return steps;
};

/** Explicit unit-count division, not scaled storage coefficients. */
export function decimalDivisionRangeCandidates(range: CanonicalNumericRange) {
    if (!range || range.min !== 0 || ![100, 120, 1000].includes(range.max)) throw new Error('Unsupported decimal grouping range.');
    const expected = createCanonicalNumericRange(range.max);
    if (range.maximumAbove !== expected.maximumAbove || range.minimumBelow !== expected.minimumBelow)
        throw new Error('Invalid decimal grouping range witnesses.');
    return [8, 16].flatMap(divisor => Array.from({length: 4}, (_, index) => index + 1).flatMap(full =>
        Array.from({length: divisor / 2}, (_, index) => 2 * index + 1).flatMap(remainder => {
            const dividend = full * divisor + remainder;
            const maximum = Math.max(10, dividend, divisor, ...divisionSteps(dividend, divisor)
                .flatMap(step => [step.partialDividend, step.quotientDigit, step.subtrahend, step.remainder]));
            return maximum <= range.max && maximum > range.maximumAbove
                ? [{dividend, divisor, weight: 1 / (4 * divisor)}] : [];
        })));
}

/** The method writes remainder/capacity for its one partial group. Decimal coefficients and
 * the complete bars do not create a second fraction operand or a denominator comparison. */
export const decimalDivisionProfiles = ([100, 120, 1000] as const).flatMap(upper => {
    const domain = decimalDivisionRangeCandidates(createCanonicalNumericRange(upper));
    const total = domain.reduce((sum, row) => sum + row.weight, 0);
    const groups = new Map<string, {labels: string[]; rows: typeof domain}>();
    for (const row of domain) {
        const labels = [Scope[`NumbersSmaller${upper}` as keyof typeof Scope], ...requiredNumberLabels([
            {form: 'fraction', numerator: row.dividend % row.divisor, denominator: row.divisor}
        ])];
        const key = labels.join('|');
        const group = groups.get(key) ?? {labels, rows: []};
        group.rows.push(row);
        groups.set(key, group);
    }
    return [...groups.values()].map(({labels, rows}) => ({
        labels, rows, weight: rows.reduce((sum, row) => sum + row.weight, 0) / total,
        value: {upper, cellsPerGroup: rows[0]!.divisor, singleCellRemainder: rows[0]!.dividend % rows[0]!.divisor === 1}
    }));
});
