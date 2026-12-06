import {describe, expect, it} from 'vitest';
import {buildExactNumericCalculation} from '../../generators/arithmetic/exact-numeric-calculation-helpers.ts';
import type {ExactNumericalExpressionNode, RationalPropertyRelationProblem} from '../problems.ts';
import {isRationalPropertyRelationProblem} from './rational-property-relation.ts';

const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const integer = (id: string, value: number): Extract<ExactNumericalExpressionNode, {kind: 'number'}> => ({
    id, kind: 'number', value: q(value), notation: {kind: 'integer', numeral: String(value)}
});
const calculate = (operation: 'addition' | 'subtraction', operand: number) => buildExactNumericCalculation({
    id: 'root', kind: 'binary', operation, left: integer('a', 5), right: integer('b', operand)
}, {
    domain: 'rational', maximumAbsoluteValue: q(20), maximumNodes: 10, maximumDepth: 5, maximumExponent: 0
});
const relation = {
    kind: 'rational-property-relations',
    original: calculate('subtraction', 2),
    rewrites: [{reason: 'add-opposite', calculation: calculate('addition', -2)}],
    inverse: {operation: 'addition', operand: q(2), value: q(-2)},
    continuation: {adjustment: integer('extra', 4), result: q(7)}
} as const satisfies RationalPropertyRelationProblem;

describe('rational property relation guard', () => {
    it('checks exact equivalence before applying an adjustment', () => {
        expect(isRationalPropertyRelationProblem(relation)).toBe(true);
        expect(isRationalPropertyRelationProblem({...relation, rewrites: [{...relation.rewrites[0], calculation: calculate('addition', 2)}]})).toBe(false);
        expect(isRationalPropertyRelationProblem({...relation, continuation: {...relation.continuation, result: q(8)}})).toBe(false);
        expect(isRationalPropertyRelationProblem({...relation, continuation: {...relation.continuation,
            adjustment: {...relation.continuation.adjustment, notation: {kind: 'integer', numeral: '40'}}}})).toBe(false);
    });

    it('rejects a wrong additive inverse or reciprocal', () => {
        expect(isRationalPropertyRelationProblem({...relation, inverse: {...relation.inverse, value: q(2)}})).toBe(false);
        expect(isRationalPropertyRelationProblem({...relation, inverse: {operation: 'multiplication', operand: q(-2), value: q(1, 2)}})).toBe(false);
    });
});
