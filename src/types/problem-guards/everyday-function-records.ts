import type {EverydayFunctionRecordsProblem} from '../everyday-function-record-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export function isEverydayFunctionRecordsProblem(value: unknown): value is EverydayFunctionRecordsProblem {
    if (!isRecord(value) || value.kind !== 'everyday-function-records') return false;
    const {context, fixedAmount, amountPerItem, records} = value;
    if (context !== 'ticket-purchase' && context !== 'poster-order' && context !== 'supply-crate') return false;
    if (!isSafeInteger(fixedAmount) || !isSafeInteger(amountPerItem)
        || !isDenseArray(records) || records.length !== 5) return false;
    if (context === 'ticket-purchase' ? fixedAmount !== 0 || amountPerItem < 3 || amountPerItem > 4
        : fixedAmount < 1 || fixedAmount > 4 || amountPerItem < 2 || amountPerItem > 3) return false;
    return records.every((record, index) => isRecord(record)
        && record.x === index + 1 && record.y === fixedAmount + (index + 1) * amountPerItem);
}
