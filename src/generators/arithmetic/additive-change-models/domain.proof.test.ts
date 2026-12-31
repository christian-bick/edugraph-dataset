import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {additiveChangeCounts} from './domain.ts';

it.each([
    ['addition', 10, 1], ['subtraction', 20, 2]
] as const)('proves all bounded positive count and width claims for %s', (operation, upper, largestOperandDigits) => {
    const domain = additiveChangeCounts[operation];
    const range = createCanonicalNumericRange(upper);
    const direction = operation === 'addition' ? 1 : -1;

    expect(domain).toHaveLength(16);
    expect(new Set(domain.map(pair => pair.join(','))).size).toBe(16);
    for (const [initial, changed] of domain) {
        const result = initial + direction * changed;
        const quantities = [initial, changed, result];
        expect(hasCanonicalRangeWitness(quantities, range)).toBe(true);
        expect(quantities.every(quantity => Number.isSafeInteger(quantity) && quantity > 0)).toBe(true);
        expect(String(Math.min(initial, changed))).toHaveLength(1);
        expect(String(Math.max(initial, changed))).toHaveLength(largestOperandDigits);
        expect(Math.max(...quantities)).toBeLessThanOrEqual(14);
    }
});
