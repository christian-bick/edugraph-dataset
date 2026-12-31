import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {isCanonicalArithmeticErrorRepair} from '../../../types/problem-guards/arithmetic-error-trace.ts';
import {arithmeticErrorTraceDomain} from './domain.ts';

describe('arithmetic repair trace domain', () => {
    it.each([
        ['addition', 559, 20, 1000, 2],
        ['subtraction', 287, 20, 100, 2],
        ['multiplication', 13, 0, 1000, 1],
        ['division', 10, 0, 100, 1]
    ] as const)('proves every %s trace and its numeric lens claims', (operation, count, lower, upper, smallestDigits) => {
        const domain = arithmeticErrorTraceDomain(operation)!;
        const range = createCanonicalNumericRange(upper, lower);
        expect(domain).toHaveLength(count);
        expect(new Set(domain.map(problem => JSON.stringify(problem.original.operands))).size).toBe(count);

        for (const problem of domain) {
            expect(isCanonicalArithmeticErrorRepair(problem)).toBe(true);
            const {original, validRewrite, flawedRewrite, correctedRewrite, verification} = problem;
            const lines = [original, validRewrite, flawedRewrite, correctedRewrite, verification];
            const values = lines.flatMap(({operands, result}) => [...operands, result]);
            expect(hasCanonicalRangeWitness(values, range)).toBe(true);
            for (const {operands: [left, right], result} of lines) {
                expect(Math.max(left, right)).toBeGreaterThanOrEqual(10);
                expect(Math.max(left, right)).toBeLessThan(100);
                expect(String(Math.min(left, right))).toHaveLength(smallestDigits);
                if (operation === 'division') {
                    expect(String(left)).toHaveLength(2);
                    expect(String(right)).toHaveLength(1);
                    expect(right * result).toBe(left);
                }
            }
        }
    });
});
