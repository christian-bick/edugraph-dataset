import {describe, expect, it, vi} from 'vitest';
import {chooseWeightedIndex} from './weighted-choice.ts';

describe('positive weighted sampling', () => {
    it('preserves exact uniform buckets and entropy use, including singleton choices', () => {
        const random = vi.fn(() => 0.3);
        expect(chooseWeightedIndex([9], random)).toBe(0);
        expect(random).not.toHaveBeenCalled();
        for (const draw of [0, 0.1, 0.25, 0.499, 0.5, 0.75, 0.999999]) {
            expect(chooseWeightedIndex([2, 2, 2, 2], () => draw)).toBe(Math.floor(draw * 4));
        }
        expect(chooseWeightedIndex([1, 3], random)).toBe(1);
        expect(random).toHaveBeenCalledTimes(1);
    });
    it('uses the exact interval boundaries and keeps mass ratios scale-independent', () => {
        for (const weights of [[1, 2, 1], [1e300, 2e300, 1e300], [1e-300, 2e-300, 1e-300]]) {
            expect([0, 0.249, 0.25, 0.749, 0.75, 0.999999].map(draw =>
                chooseWeightedIndex(weights, () => draw))).toEqual([0, 0, 1, 1, 2, 2]);
        }
    });
    it('rejects invalid masses, entropy and unrepresentable scale before silently dropping support', () => {
        for (const weights of [[], [0], [-1], [NaN], [Infinity], [1, 0]]) {
            expect(() => chooseWeightedIndex(weights, () => 0)).toThrow(/positive/);
        }
        expect(() => chooseWeightedIndex([1], null as never)).toThrow(/callback/);
        for (const draw of [-1, 1, NaN, Infinity]) {
            expect(() => chooseWeightedIndex([1, 2], () => draw)).toThrow(/\[0, 1\)/);
        }
        expect(() => chooseWeightedIndex([Number.MIN_VALUE, Number.MAX_VALUE], () => 0)).toThrow(/precision/);
        const entropy = vi.fn(() => 0);
        expect(() => chooseWeightedIndex([1, Number.EPSILON / 4, 1], entropy)).toThrow(/precision/);
        expect(entropy).not.toHaveBeenCalled();
    });
});
