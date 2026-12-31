import { describe, it, expect } from 'vitest';
import { getCorrectChoice } from './helpers.ts';

describe('numbers-compare-counting helpers', () => {
    it('determines correct choice for more question', () => {
        expect(getCorrectChoice(5, 3, false)).toBe('A');
        expect(getCorrectChoice(2, 4, false)).toBe('B');
        expect(getCorrectChoice(4, 4, false)).toBe('equal');
    });

    it('determines correct choice for fewer question', () => {
        expect(getCorrectChoice(5, 3, true)).toBe('B');
        expect(getCorrectChoice(2, 4, true)).toBe('A');
        expect(getCorrectChoice(4, 4, true)).toBe('equal');
    });
});
