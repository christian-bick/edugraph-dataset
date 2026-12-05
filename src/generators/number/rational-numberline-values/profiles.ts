import {Area, Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {makeSignedRational} from '../signed-rational-helpers.ts';
import {rationalLineScales} from './domain.ts';

export type NumberKind = 'integer' | 'fraction' | 'decimal';
export type SignDomain = 'nonnegative' | 'signed';
const kindLabels = {
    integer: [Area.NumerationWithIntegers, Scope.IntegerNumbers],
    fraction: [Area.NumerationWithFractions, Scope.FractionNumbers, Scope.ProperFractions],
    decimal: [Area.NumerationWithDecimals, Scope.DecimalNumbers]
};
export interface RationalLineFrame {
    radius: number; stepNumerator: number; denominator: number; precision: number; point: number; weight: number;
}

export function rationalLineCandidates(numberKind: NumberKind, signDomain: SignDomain, upper: number): RationalLineFrame[] {
    const scales = rationalLineScales(numberKind, createCanonicalNumericRange(upper));
    const denominators = numberKind === 'integer' ? [1] : numberKind === 'fraction' ? [2, 3, 4, 6, 8] : [2, 4, 10];
    return scales.flatMap(({radius, stepNumerator}) => denominators.flatMap(denominator => [2, 3].flatMap(precision => {
        const points = signDomain === 'signed' ? radius : radius + 1;
        return Array.from({length: points}, (_, point) => ({radius, stepNumerator, denominator, precision, point,
            weight: 1 / (scales.length * denominators.length * 2 * points)}));
    })));
}

/** The marked tick has a canonical label, while the point can keep an unreduced fraction.
 * The task connects those two notations using the supplied scale step. Other ticks are navigation. */
export function rationalLineNumberLabels(row: RationalLineFrame, numberKind: NumberKind, signDomain: SignDomain) {
    const {point, radius, stepNumerator, denominator, precision} = row;
    const quantity = (tick: number): RequiredNumberQuantity => {
        const numerator = tick * stepNumerator;
        if (numberKind === 'integer') return {form: 'integer', value: numerator};
        if (numberKind === 'fraction') return {form: 'fraction', numerator, denominator};
        return {form: 'decimal', decimalPlaces: precision, scaledInteger: numerator * 10 ** precision / denominator};
    };
    const position = signDomain === 'signed' ? point - radius : point;
    const quantities = [quantity(1), quantity(position)];
    if (numberKind === 'fraction') quantities.push({form: 'fraction', ...makeSignedRational(position, denominator)});
    return requiredNumberLabels(quantities);
}

export const rationalLineProfiles = (['integer', 'fraction', 'decimal'] as const).flatMap(numberKind =>
    (['nonnegative', 'signed'] as const).flatMap(signDomain => {
        const bounds = numberKind === 'integer' ? [5, 10, 20] : [5];
        return bounds.flatMap(upper => {
            const groups = new Map<string, {labels: string[]; rows: RationalLineFrame[]; weight: number}>();
            for (const row of rationalLineCandidates(numberKind, signDomain, upper)) {
                const labels = [...new Set([...kindLabels[numberKind], Scope[`NumbersSmaller${upper}` as keyof typeof Scope],
                    signDomain === 'signed' ? Scope.NumbersWithNegatives : Scope.NumbersWithoutNegatives,
                    ...rationalLineNumberLabels(row, numberKind, signDomain)])].sort();
                const key = labels.join('|');
                const group = groups.get(key) ?? {labels, rows: [], weight: 0};
                group.rows.push(row);
                group.weight += row.weight;
                groups.set(key, group);
            }
            return [...groups.values()].map(({labels, rows, weight}, partition) => ({
                labels, rows, weight: weight / bounds.length, value: {numberKind, signDomain, upper, partition}
            }));
        });
    }));
