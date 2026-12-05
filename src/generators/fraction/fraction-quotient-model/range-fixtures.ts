import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';

const originalQuotientRange: CanonicalNumericRange = {min: 0, max: Number.MAX_SAFE_INTEGER, maximumAbove: -1, minimumBelow: 5};

/** Explicit default profiles for pre-existing test fixtures. Production resolves
 * its mathematical range through the schema and never imports this helper. */
export const quotientFixtureRange = (role: string | undefined, profile?: string) => role?.startsWith('unit-dividend-')
    ? originalQuotientRange : createCanonicalNumericRange(role === 'fraction-as-quotient' || role === 'whole-sharing-equation'
        ? 10 : profile === 'zero' ? 5 : 100);
