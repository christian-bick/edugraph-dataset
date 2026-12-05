import type {MultistepRatioProblem, RatioRational} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

const isPositiveRational = (value: unknown): value is RatioRational =>
    isCanonicalSignedRational(value) && value.numerator > 0;

function isIngredient(value: unknown): value is MultistepRatioProblem['ingredients'][number] {
    return isRecord(value) && isTrimmedNonemptyString(value.name)
        && isSafeInteger(value.parts) && value.parts > 0
        && isPositiveRational(value.firstBatchAmount) && isPositiveRational(value.secondBatchAmount);
}

function productEquals(first: RatioRational, second: RatioRational, product: RatioRational): boolean {
    return BigInt(first.numerator) * BigInt(second.numerator) * BigInt(product.denominator)
        === BigInt(product.numerator) * BigInt(first.denominator) * BigInt(second.denominator);
}

/** Verify the exact split of the first batch and the single scale applied to both amounts. */
export function isMultistepRatioProblem(data: unknown): data is MultistepRatioProblem {
    if (!isRecord(data) || data.kind !== 'multistep-ratio' || (data.unit !== 'cups' && data.unit !== 'liters')
        || !isPositiveRational(data.firstBatchTotal) || !isPositiveRational(data.firstBatchUnitPart)
        || !isPositiveRational(data.secondBatchScale) || data.secondBatchScale.denominator === 1
        || !isDenseArray(data.ingredients) || data.ingredients.length !== 2
        || !isIngredient(data.ingredients[0]) || !isIngredient(data.ingredients[1])) return false;
    const [first, second] = data.ingredients;
    const totalParts = first.parts + second.parts;
    const {firstBatchTotal, firstBatchUnitPart, secondBatchScale} = data;
    return first.name !== second.name && isSafeInteger(totalParts)
        && productEquals(firstBatchUnitPart, {numerator: totalParts, denominator: 1}, firstBatchTotal)
        && [first, second].every(ingredient =>
            productEquals(firstBatchUnitPart, {numerator: ingredient.parts, denominator: 1}, ingredient.firstBatchAmount)
            && productEquals(ingredient.firstBatchAmount, secondBatchScale, ingredient.secondBatchAmount));
}
