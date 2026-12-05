import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {comparisonPartCountUpper, hasComparisonPartCountUpper} from './range-domain.ts';

describe('fraction-comparison canonical part-count domain', () => {
    it.each([5, 10] as const)('validates the complete upper%s contract', upper => {
        expect(comparisonPartCountUpper(createCanonicalNumericRange(upper))).toBe(upper);
        expect(hasComparisonPartCountUpper(3, 4, upper)).toBe(upper === 5);
        expect(hasComparisonPartCountUpper(3, 8, upper)).toBe(upper === 10);
        expect(hasComparisonPartCountUpper(8, 8, upper)).toBe(upper === 10);
    });

    it('rejects a corrupted minimum witness before sampling', () => {
        expect(() => comparisonPartCountUpper({...createCanonicalNumericRange(5), minimumBelow: 10})).toThrow('witnesses');
    });
});
