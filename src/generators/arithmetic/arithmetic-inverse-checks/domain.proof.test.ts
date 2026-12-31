import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {arithmeticTraceResult} from '../../../types/problem-guards/arithmetic-error-trace.ts';
import {buildArithmeticInverseCheck, isArithmeticInverseCheckProblem} from '../../../types/problem-guards/arithmetic-inverse-check.ts';
import {inverseCheckFrames} from './domain.ts';

it.each([
    ['additive', 20, 2, ['addition', 'subtraction']],
    ['multiplicative', 5, 1, ['multiplication', 'division']]
] as const)('proves range, widths, exact arithmetic and candidate truth for each %s direction',
    (profile, lowerBound, smallestWidth, operations) => {
        const range = createCanonicalNumericRange(100, lowerBound);
        const facts = inverseCheckFrames[profile];
        expect(facts.length).toBeGreaterThanOrEqual(8);
        for (const pair of facts) {
            expect(pair.map(frame => frame.operation)).toEqual([...operations]);
            for (const {operation, operands, candidates} of pair) {
                expect(new Set(candidates).size).toBe(3);
                expect(candidates[0]).toBe(arithmeticTraceResult(operation, operands));
                for (const [index, candidate] of candidates.entries()) {
                    const data = buildArithmeticInverseCheck(operation, operands, candidate);
                    expect(isArithmeticInverseCheckProblem(data)).toBe(true);
                    if (!data) throw new Error('Expected an exact inverse calculation.');
                    expect(data.inverse.operation).toBe(operations.find(other => other !== operation));
                    expect(data.inverse.result === operands[0]).toBe(index === 0);
                    expect(Math.abs(data.inverse.result - operands[0])).toBe(
                        index === 0 ? 0 : operation === 'division' ? operands[1] : 1);
                    for (const [left, right] of [data.operands, data.inverse.operands]) {
                        expect(String(Math.min(left, right))).toHaveLength(smallestWidth);
                        expect(String(Math.max(left, right))).toHaveLength(2);
                    }
                    const sizes = [...operands, candidate, ...data.inverse.operands, data.inverse.result];
                    expect(sizes.every(value => Number.isSafeInteger(value) && value > 0)).toBe(true);
                    expect(hasCanonicalRangeWitness(sizes, range)).toBe(true);
                }
            }
        }
    });
