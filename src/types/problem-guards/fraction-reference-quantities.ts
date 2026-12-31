import type {FractionReferenceQuantitiesProblem, FractionReferenceQuantity} from '../fraction-reference-quantities.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export function fractionReferenceQuantity(numerator: number, denominator: number, partSize: number): FractionReferenceQuantity {
    return {
        partSize,
        wholeSize: denominator * partSize,
        selectedSize: numerator * partSize,
        selectedParts: numerator > denominator ? [denominator, numerator - denominator] : [numerator]
    };
}

function isReferenceQuantity(value: unknown, numerator: number, denominator: number): value is FractionReferenceQuantity {
    if (!isRecord(value) || !isSafeInteger(value.partSize) || value.partSize < 1 || value.partSize > 20
        || !isDenseArray(value.selectedParts)) return false;
    const expected = fractionReferenceQuantity(numerator, denominator, value.partSize);
    const selected = value.selectedParts;
    return value.wholeSize === expected.wholeSize && value.selectedSize === expected.selectedSize
        && selected.length === expected.selectedParts.length && expected.selectedParts.every((count, index) => count === selected[index]);
}

export function isFractionReferenceQuantitiesProblem(value: unknown): value is FractionReferenceQuantitiesProblem {
    if (!isRecord(value) || value.kind !== 'fraction-reference-quantities' || !isDenseArray(value.quantities)) return false;
    const {numerator, denominator, quantities} = value;
    if (!isSafeInteger(numerator) || !isSafeInteger(denominator) || denominator < 3 || denominator > 5
        || numerator < 1 || numerator === denominator || numerator >= 2 * denominator
        || !quantities.every(quantity => isReferenceQuantity(quantity, numerator, denominator))) return false;

    const [first, second] = quantities;
    if (!first) return false;
    if (value.profile === 'across-wholes') {
        return quantities.length === 1 && numerator > denominator && first.wholeSize > 20 && first.selectedSize <= 50;
    }

    if (numerator >= denominator) return false;
    if (value.profile === 'compare-collections') {
        return quantities.length === 2 && value.scaleFactor === 2 && first.partSize >= 2 && second.partSize === 2 * first.partSize
            && second.wholeSize > 10 && second.wholeSize <= 20;
    }

    if (!quantities.every(quantity => quantity.wholeSize > 10 && quantity.wholeSize <= 20)) return false;
    if (value.profile === 'one-whole') return quantities.length === 1;
    return value.profile === 'compare-whole-sizes' && quantities.length === 2 && first.wholeSize !== second.wholeSize;
}
