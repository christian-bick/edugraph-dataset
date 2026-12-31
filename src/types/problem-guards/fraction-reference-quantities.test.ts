import {describe, expect, it} from 'vitest';
import type {FractionReferenceQuantitiesProblem} from '../fraction-reference-quantities.ts';
import {fractionReferenceQuantity, isFractionReferenceQuantitiesProblem} from './fraction-reference-quantities.ts';

const kind = 'fraction-reference-quantities';
const first = fractionReferenceQuantity(2, 4, 2);
const second = fractionReferenceQuantity(2, 4, 4);
const collections = {
    kind, profile: 'compare-collections', numerator: 2, denominator: 4, quantities: [first, second], scaleFactor: 2
} as const satisfies FractionReferenceQuantitiesProblem;

describe('isFractionReferenceQuantitiesProblem', () => {
    it('accepts two genuinely scaled collections and rejects changes that break the equivalence', () => {
        expect(isFractionReferenceQuantitiesProblem(collections)).toBe(true);
        expect(isFractionReferenceQuantitiesProblem({...collections, scaleFactor: 3})).toBe(false);
        expect(isFractionReferenceQuantitiesProblem({...collections, quantities: [first, first]})).toBe(false);
        expect(isFractionReferenceQuantitiesProblem({...collections, quantities: [first, {...second, selectedSize: 7}]})).toBe(false);
        expect(isFractionReferenceQuantitiesProblem({...collections, quantities: [first, {...second, selectedParts: [1, 1]}]})).toBe(false);
    });

    it('requires complete and partial copies of the same unit for an improper fraction', () => {
        const quantity = fractionReferenceQuantity(7, 4, 6);
        const across = {kind, profile: 'across-wholes', numerator: 7, denominator: 4, quantities: [quantity]};
        expect(isFractionReferenceQuantitiesProblem(across)).toBe(true);
        expect(isFractionReferenceQuantitiesProblem({...across, quantities: [{...quantity, selectedParts: [3, 4]}]})).toBe(false);
        expect(isFractionReferenceQuantitiesProblem({...across, profile: 'one-whole'})).toBe(false);
    });

    it('rejects equal reference sizes in the two-strip comparison and a missing part', () => {
        const other = fractionReferenceQuantity(2, 4, 3);
        const comparison = {kind, profile: 'compare-whole-sizes', numerator: 2, denominator: 4, quantities: [other, second]};
        expect(isFractionReferenceQuantitiesProblem(comparison)).toBe(true);
        expect(isFractionReferenceQuantitiesProblem({...comparison, quantities: [second, second]})).toBe(false);
        expect(isFractionReferenceQuantitiesProblem({...comparison, quantities: [other, {...second, selectedParts: []}]})).toBe(false);
        expect(isFractionReferenceQuantitiesProblem({...comparison, numerator: 4})).toBe(false);
    });
});
