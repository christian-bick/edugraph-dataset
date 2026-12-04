import {describe, expect, it} from 'vitest';
import {isDenseArray} from './values.ts';

describe('dense payload arrays', () => {
    it('requires an own slot at each index, including when a prototype supplies the missing value', () => {
        const inherited = Object.setPrototypeOf(new Array(1), ['inherited']);
        expect(isDenseArray(inherited)).toBe(false);
        expect(isDenseArray({0: 'own', length: 1})).toBe(false);
        expect(isDenseArray([undefined])).toBe(true);
        expect(isDenseArray([])).toBe(true);
    });
});
