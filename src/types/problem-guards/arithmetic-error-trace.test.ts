import {describe, expect, it} from 'vitest';
import type {ArithmeticErrorRepairProblem} from '../problems.ts';
import {isCanonicalArithmeticErrorRepair} from './arithmetic-error-trace.ts';

const example: ArithmeticErrorRepairProblem = {
    kind: 'arithmetic-error-trace',
    operation: 'addition',
    original: {operands: [68, 57], result: 125},
    validRewrite: {operands: [70, 55], result: 125},
    flawedRewrite: {operands: [71, 55], result: 126},
    correctedRewrite: {operands: [71, 54], result: 125},
    verification: {operands: [64, 61], result: 125},
    defect: 'uncompensated-addend-increase'
};

describe('arithmetic error trace contract', () => {
    it('accepts a precise causal error and separately verified correction', () => {
        expect(isCanonicalArithmeticErrorRepair(example)).toBe(true);
    });

    it.each([
        null, [], {}, {...example, operation: 'root'}, {...example, original: null},
        {...example, original: {operands: [68], result: 125}},
        {...example, original: {operands: [68, 57], result: 124}},
        {...example, validRewrite: {operands: [71, 55], result: 126}},
        {...example, flawedRewrite: {operands: [71, 54], result: 125}},
        {...example, flawedRewrite: {operands: [70, 56], result: 126}},
        {...example, correctedRewrite: {operands: [71, 55], result: 126}},
        {...example, verification: example.correctedRewrite},
        {...example, verification: {operands: [65, 61], result: 126}},
        {...example, verification: {operands: [69, 56], result: 125}},
        {...example, defect: 'unmatched-minuend-increase'}
    ])('rejects malformed or contradictory trace evidence %#', data => {
        expect(isCanonicalArithmeticErrorRepair(data)).toBe(false);
    });
});
