import {describe, expect, it} from 'vitest';
import {isWholeNumberIntervalProblem} from './whole-number-interval.ts';

const interior = {ticks: [3, 5, 7, 9], pointIndex: 2};
const endpoint = {ticks: [980_000, 990_000, 1_000_000], pointIndex: 2};
const problem = {kind: 'whole-number-interval', intervals: [interior, endpoint]};

describe('isWholeNumberIntervalProblem', () => {
    it('accepts a positive interior location and the exact rightmost one-million location', () => {
        expect(isWholeNumberIntervalProblem(problem)).toBe(true);
    });

    it.each([
        {ticks: [2, 4], pointIndex: 2},
        {ticks: [1, 2, 3, 4, 5, 6, 7, 8], pointIndex: 2},
        {ticks: [0, 2, 4, 6], pointIndex: 2},
        {ticks: [4, 3, 2, 1], pointIndex: 2},
        {ticks: [1, 1, 1, 1], pointIndex: 2},
        {ticks: [1, 2, 4, 5], pointIndex: 2},
        {ticks: [1, 2.5, 4, 5.5], pointIndex: 2},
        {ticks: [10, 500_010, 1_000_010, 1_500_010], pointIndex: 2},
        {ticks: new Array(4), pointIndex: 2},
        {...interior, pointIndex: 1},
        {...interior, pointIndex: 2.5},
        {...interior, pointIndex: 3},
        {...interior, pointIndex: 4}
    ])('rejects malformed or out-of-range interior interval %j', candidate => {
        expect(isWholeNumberIntervalProblem({...problem, intervals: [candidate, endpoint]})).toBe(false);
    });

    it('requires a dense pair of intervals and a marked endpoint of exactly one million', () => {
        expect(isWholeNumberIntervalProblem(null)).toBe(false);
        expect(isWholeNumberIntervalProblem({...problem, kind: 'different'})).toBe(false);
        expect(isWholeNumberIntervalProblem({...problem, intervals: 'invalid'})).toBe(false);
        expect(isWholeNumberIntervalProblem({...problem, intervals: [interior]})).toBe(false);
        expect(isWholeNumberIntervalProblem({...problem, intervals: [interior, {...endpoint, pointIndex: 1}]})).toBe(false);
        expect(isWholeNumberIntervalProblem({...problem, intervals: [interior, {...endpoint,
            ticks: [970_000, 980_000, 990_000]}]})).toBe(false);
    });
});
