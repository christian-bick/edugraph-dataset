import type {AdditiveChangeProblem} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

function isNonemptySetOfObjectIds(value: unknown): value is readonly number[] {
    return isDenseArray(value) && value.length > 0
        && value.every(id => isSafeInteger(id) && id > 0)
        && new Set(value).size === value.length;
}

/** Prove that the result contains exactly the same objects as the modeled union or difference. */
export function isAdditiveChangeProblem(value: unknown): value is AdditiveChangeProblem {
    if (!isRecord(value) || value.kind !== 'additive-change' || (value.operation !== 'addition' && value.operation !== 'subtraction')) {
        return false;
    }
    const {initialObjectIds, changedObjectIds, resultObjectIds} = value;
    if (!isNonemptySetOfObjectIds(initialObjectIds) || !isNonemptySetOfObjectIds(changedObjectIds)
        || !isNonemptySetOfObjectIds(resultObjectIds)) return false;

    const initial = new Set(initialObjectIds);
    const changed = new Set(changedObjectIds);
    const result = new Set(resultObjectIds);
    if (value.operation === 'addition') {
        return result.size === initial.size + changed.size
            && initialObjectIds.every(id => result.has(id))
            && changedObjectIds.every(id => !initial.has(id) && result.has(id));
    }
    return result.size === initial.size - changed.size
        && changedObjectIds.every(id => initial.has(id) && !result.has(id))
        && resultObjectIds.every(id => initial.has(id));
}
