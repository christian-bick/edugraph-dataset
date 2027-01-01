import {expect, it} from 'vitest';
import type {EverydayFunctionRecordsProblem} from '../everyday-function-record-problems.ts';
import {isEverydayFunctionRecordsProblem} from './everyday-function-records.ts';

const data: EverydayFunctionRecordsProblem = {
    kind: 'everyday-function-records', context: 'poster-order', fixedAmount: 2, amountPerItem: 3,
    records: [{x: 1, y: 5}, {x: 2, y: 8}, {x: 3, y: 11}, {x: 4, y: 14}, {x: 5, y: 17}]
};

it('verifies same-rule rows with distinct consecutive inputs and a compatible everyday context', () => {
    expect(isEverydayFunctionRecordsProblem(data)).toBe(true);
    const changes = [
        {context: 'ticket-purchase'}, {context: 'purchase'}, {fixedAmount: -2}, {amountPerItem: 4},
        {records: data.records.slice(1)}, {records: [data.records[0], ...data.records.slice(0, -1)]},
        {records: [{x: 1, y: 6}, ...data.records.slice(1)]}
    ];
    for (const change of changes) expect(isEverydayFunctionRecordsProblem({...data, ...change})).toBe(false);
    expect(isEverydayFunctionRecordsProblem(null)).toBe(false);
});
