import {Scope} from 'edugraph-ts';
import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {STANDARD_DECIMAL_DIVISION_UPPERS, standardDecimalDivisionCases, type DecimalDivisionCase} from './domain.ts';

const bands = [Scope.NumbersSmaller10, Scope.NumbersSmaller20, Scope.NumbersSmaller100,
    Scope.NumbersSmaller120, Scope.NumbersSmaller1000, Scope.NumbersSmaller10000,
    Scope.NumbersSmaller100000, Scope.NumbersSmaller1000000];
const dividends = [Scope.SingleDigitDividend, Scope.TwoDigitDividend, Scope.ThreeDigitDividend,
    Scope.FourDigitDividend, Scope.MultipleDigitDividend];
const divisors = [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor, Scope.ThreeDigitDivisor, Scope.MultipleDigitDivisor];

interface RoleCase {
    readonly source: DecimalDivisionCase;
    readonly first: number;
    readonly step: number;
    readonly count: number;
    readonly weight: number;
    readonly wholePeriod?: number;
}
interface RoleProfile {
    labels: string[];
    value: CanonicalNumericRange & {dividendDigits: number | null; divisorDigits: number | null};
    cases: RoleCase[];
    weight: number;
}
const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
const wholeCount = (start: number, count: number, period: number): number =>
    Math.floor((start + count - 1) / period) - Math.floor((start - 1) / period);

/** A whole-valued dividend can be written as an integer only if the divisor
 * is a decimal. Exactly one of the scale+1 equiprobable trims removes the point.
 * Split off its original mass before sampling, retaining 3.0 as a decimal. */
function partition(max: number, band: Scope): RoleProfile[] {
    const range = createCanonicalNumericRange(max);
    const groups = new Map<string, RoleProfile>();
    const add = (dividendDigits: number | null, divisorDigits: number | null, row: RoleCase) => {
        const key = JSON.stringify([dividendDigits, divisorDigits]);
        const group = groups.get(key) ?? {
            labels: [band, ...(dividendDigits ? [Scope.IntegerDividend, dividends[dividendDigits - 1]!] : [Scope.DecimalDividend]),
                ...(divisorDigits ? [Scope.IntegerDivisor, divisors[divisorDigits - 1]!] : [Scope.DecimalDivisor])],
            value: {...range, dividendDigits, divisorDigits}, weight: 0, cases: [] as RoleCase[]
        };
        group.weight += row.weight;
        group.cases.push(row);
        groups.set(key, group);
    };
    for (const source of standardDecimalDivisionCases(range)) {
        const {first, step, last, weight, divisorCoefficient: divisor, divisorScale, quotientScale} = source;
        const count = Math.floor((last - first) / step) + 1;
        const row = {source, first, step, count, weight};
        if (!divisorScale) {
            add(null, String(divisor).length, row);
            continue;
        }
        const scale = divisorScale + quotientScale, denominator = 10 ** scale;
        // Source progressions are aligned multiples of their step. The dividend
        // is whole precisely when the coefficient index is a multiple of period.
        const period = denominator / gcd(denominator, step * divisor);
        const whole = wholeCount(first / step, count, period);
        if (!whole) {
            add(null, null, row);
            continue;
        }
        const trimMass = weight / count / (scale + 1);
        add(null, null, {...row, wholePeriod: period, weight: weight - whole * trimMass});
        const stride = period * step;
        for (let digits = 1; digits <= dividends.length; digits++) {
            const lower = digits === 1 ? 0 : 10 ** (digits - 1);
            const upper = digits === dividends.length ? Infinity : 10 ** digits - 1;
            const start = Math.ceil(Math.max(first, lower * denominator / divisor) / stride) * stride;
            const end = Math.min(last, upper * denominator / divisor);
            if (start > end) continue;
            const length = Math.floor((end - start) / stride) + 1;
            add(digits, null, {source, first: start, step: stride, count: length, weight: length * trimMass});
        }
    }
    const total = [...groups.values()].reduce((sum, group) => sum + group.weight, 0);
    return [...groups.values()].map(group => ({...group, weight: group.weight / total}));
}

export const decimalDivisionProfiles = STANDARD_DECIMAL_DIVISION_UPPERS.flatMap((upper, index) => partition(upper, bands[index]!));

export function divisionRoleCases(range: RoleProfile['value']) {
    const group = decimalDivisionProfiles.find(({value}) =>
        Object.entries(value).every(([key, member]) => range?.[key as keyof typeof value] === member));
    if (!group) throw new GeneratorValidationError('standard-algorithm-decimal-division', 'Select a supported operand profile.');
    return group.cases;
}

/** Whole-valued coefficients in a decimal-only row have one fewer eligible trim. */
export function coefficientAt(row: RoleCase, fraction: number): number {
    const {first, step, count, wholePeriod, source} = row;
    if (!wholePeriod) return first + step * Math.floor(fraction * count);
    const mass = (size: number) => size - wholeCount(first / step, size, wholePeriod)
        / (source.divisorScale + source.quotientScale + 1);
    const position = fraction * mass(count);
    let low = 0, high = count - 1;
    while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (position < mass(middle + 1)) high = middle;
        else low = middle + 1;
    }
    return first + step * low;
}
