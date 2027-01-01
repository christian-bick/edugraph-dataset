import {type CategoryShare, type CategorySharesProblem, categoryTotal} from '../category-shares.ts';
import {isDenseArray, isRecord, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

const isShare = (value: unknown): value is CategoryShare => isRecord(value)
    && isTrimmedNonemptyString(value.name) && isSafeInteger(value.count) && value.count > 0;

export function isCategoryShares(value: unknown): value is CategorySharesProblem {
    if (!isRecord(value) || value.kind !== 'category-shares' || !isTrimmedNonemptyString(value.context)
        || !isSafeInteger(value.focus) || value.focus < 0 || value.focus > 3 || !isDenseArray(value.categories)
        || value.categories.length !== 4 || !value.categories.every(isShare)) return false;
    const total = categoryTotal(value.categories);
    return new Set(value.categories.map(category => category.name)).size === 4 && total <= 40 && 360 % total === 0;
}
