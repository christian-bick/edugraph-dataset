import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import type {AlgebraNumericProfile, ExpressionInputs} from './numeric-profiles.ts';

export type DivisorForm = 'integer' | 'fraction';
type NumericFamily = 'terms' | 'pair' | 'grouped' | 'quotient';
const familyFor = (relation: string): NumericFamily | undefined => relation === 'numeric-terms' ? 'terms'
    : relation === 'numeric-sum' ? 'pair' : relation === 'numeric-quotient' ? 'quotient'
        : ['numeric-factors', 'numeric-product', 'numeric-grouped'].includes(relation) ? 'grouped' : undefined;
const candidates = canonicalRangeProfiles.filter(profile => profile.range.max <= 100);
// The finite-domain proof checks that these advertised bands are exactly the ones with tickets.
export const numericExpressionRangeProfiles = candidates.filter(({range}) => range.min === 0
    || range.min === 5 && (range.max === 10 || range.max === 100));
const domainKey = (family: NumericFamily, profile: AlgebraNumericProfile, range: CanonicalNumericRange) =>
    `${family}:${profile}:${range.min}:${range.max}`;

/** Original five independent uniform draws, encoded before rational reduction. */
function rawInputsAt(index: number) {
    const denominator = index % 4 + 1;
    index = Math.floor(index / 4);
    const numerator = index % 17 - 8;
    index = Math.floor(index / 17);
    const c = index % 5 + 1;
    index = Math.floor(index / 5);
    return {a: Math.floor(index / 6) + 2, b: index % 6 + 1, c, numerator, denominator};
}

/** The approved structural quantities share one positive denominator; no unused evaluations participate. */
function participatingNumerators(family: NumericFamily, raw: ReturnType<typeof rawInputsAt>) {
    const n = family === 'quotient' && raw.numerator === 0 ? -1 : raw.numerator;
    const d = family === 'quotient' && raw.numerator === 0 ? 2 : raw.denominator;
    const {a, b, c} = raw;
    return {denominator: d, numerators: family === 'terms' ? [a * d, b * d, c * d, n, a * n, -b * n]
        : family === 'pair' || family === 'quotient' ? [a * d, n] : [a * d, b * d, n]};
}

/** Compact integer tickets preserve duplicate raw paths, rather than storing generated expression trees. */
const domainsByFamily = new Map<NumericFamily, Map<string, Uint16Array>>();
function familyDomains(family: NumericFamily): ReadonlyMap<string, Uint16Array> {
    const cached = domainsByFamily.get(family);
    if (cached) return cached;
    const cells = new Map<string, number[]>();
    for (let index = 0; index < 8 * 6 * 5 * 17 * 4; index++) {
        const {numerators, denominator: d} = participatingNumerators(family, rawInputsAt(index));
        const profile = ((numerators.some(n => n < 0) ? 3 : 1) + Number(numerators.includes(0))) as AlgebraNumericProfile;
        const minimum = Math.min(...numerators.map(Math.abs)), maximum = Math.max(...numerators.map(Math.abs));
        const chosen = candidates.find(({range}) => minimum >= range.min * d && maximum <= range.max * d
            && maximum > range.maximumAbove * d && minimum < range.minimumBelow * d);
        if (!chosen) {
            if (minimum === maximum && candidates.some(({range}) => maximum === range.max * d)) continue;
            throw new Error('A structural numeric input has no canonical range.');
        }
        const key = domainKey(family, profile, chosen.range);
        // The zero ticket becomes -1/2 before the quotient is shown. Preserve
        // all raw tickets, including different inputs for the same reduced number.
        const keys = [key];
        if (family === 'quotient') keys.push(key + (numerators[1]! % d === 0 ? ':integer' : ':fraction'));
        for (const cell of keys) {
            if (!cells.has(cell)) cells.set(cell, []);
            cells.get(cell)!.push(index);
        }
    }
    const domains = new Map([...cells].map(([key, indices]) => [key, Uint16Array.from(indices)]));
    domainsByFamily.set(family, domains);
    return domains;
}
function domainFor(relation: string, profile: AlgebraNumericProfile, range: CanonicalNumericRange, divisor?: DivisorForm) {
    const family = familyFor(relation);
    const validRange = range && !Object.is(range.min, -0) && candidates.find(candidate =>
        Object.entries(candidate.range).every(([key, value]) => range[key as keyof CanonicalNumericRange] === value));
    return family && validRange ? familyDomains(family).get(domainKey(family, profile, range) + (divisor ? ':' + divisor : '')) : undefined;
}
export const numericExpressionCaseCount = (relation: string, profile: AlgebraNumericProfile,
    range: CanonicalNumericRange, divisor?: DivisorForm): number =>
    domainFor(relation, profile, range, divisor)?.length ?? 0;

export function numericExpressionInputsAt(relation: string, profile: AlgebraNumericProfile,
    range: CanonicalNumericRange, index: number, divisor?: DivisorForm): ExpressionInputs {
    const domain = domainFor(relation, profile, range, divisor);
    if (!domain || !Number.isInteger(index) || index < 0 || index >= domain.length) {
        throw new RangeError('Unsupported structural numeric profile or case index.');
    }
    const {a, b, c, numerator, denominator} = rawInputsAt(domain[index]!);
    return {a, b, c, input: makeSignedRational(numerator, denominator)};
}
