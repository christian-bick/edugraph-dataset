import {describe, expect, it} from 'vitest';
import {isZeroFreeStandardAlgorithm} from '../standard-algorithm-add-subtract/zero-arithmetic.ts';
import {buildStandardAddSubtractProblem} from '../standard-add-subtract-work.ts';
import {buildStandardMultiplicationProblem} from '../standard-multiplication-work.ts';
import {writtenAlgorithmChoiceDomains} from './domain.ts';

function expectMillionScope(values: readonly number[]) {
    expect(values.every(value => Number.isSafeInteger(value) && value > 0 && value <= 1_000_000)).toBe(true);
    expect(Math.max(...values)).toBeGreaterThan(100_000);
}

function expectUniqueCases(pairs: readonly (readonly [number, number])[], count: number) {
    expect(pairs).toHaveLength(count);
    expect(new Set(pairs.map(pair => pair.join(','))).size).toBe(count);
}

describe('written algorithm choice domain', () => {
    it.each(['addition', 'subtraction'] as const)('contrasts leading-place shortcuts with real regrouping for %s', operation => {
        const {shortcut, written} = writtenAlgorithmChoiceDomains[operation];
        expectUniqueCases(shortcut, 27);
        expectUniqueCases(written, 15);
        for (const [left, right] of [...shortcut, ...written]) {
            const result = operation === 'addition' ? left + right : left - right;
            expectMillionScope([left, right, result]);
            expect(String(left)).toHaveLength(6);
            expect(String(right)).toHaveLength(6);
        }
        for (const [left, right] of shortcut) {
            const data = buildStandardAddSubtractProblem(operation, left, right);
            expect(right % 100_000).toBe(0);
            expect(data.result % 100_000).toBe(left % 100_000);
            expect(data.columns.every(({regroupOut}) => regroupOut === 0)).toBe(true);
        }
        for (const [left, right] of written) {
            const data = buildStandardAddSubtractProblem(operation, left, right);
            expect(right % 100_000).not.toBe(0);
            expect(data.columns.filter(({regroupOut}) => regroupOut > 0).length).toBeGreaterThanOrEqual(2);
            expect(isZeroFreeStandardAlgorithm(data)).toBe(true);
        }
    });

    it('contrasts a single nonzero multiplication pass with two real place-aligned passes', () => {
        const {shortcut, written} = writtenAlgorithmChoiceDomains.multiplication;
        expectUniqueCases(shortcut, 27);
        expectUniqueCases(written, 27);
        for (const [left, right] of [...shortcut, ...written]) {
            expectMillionScope([left, right, left * right]);
            expect(String(left)).toHaveLength(4);
            expect(String(right)).toHaveLength(2);
        }
        for (const [left, right] of shortcut) {
            const data = buildStandardMultiplicationProblem(left, right);
            expect(right % 10).toBe(0);
            expect(data.partialRows.filter(row => row.alignedProduct > 0)).toHaveLength(1);
            expect(data.product).toBe(left * (right / 10) * 10);
        }
        for (const [left, right] of written) {
            const data = buildStandardMultiplicationProblem(left, right);
            expect(right % 10).not.toBe(0);
            expect(data.partialRows.filter(row => row.alignedProduct > 0)).toHaveLength(2);
            expect(data.partialRows.map(row => row.shiftPlaces)).toEqual([0, 1]);
            expect(data.sumColumns[0]!.addendDigits[1]).toBe(0);
            expect(data.partialRows.reduce((total, row) => total + row.alignedProduct, 0)).toBe(data.product);
        }
    });
});
