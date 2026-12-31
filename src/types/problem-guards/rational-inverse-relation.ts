import type {RationalInverseRelationProblem} from '../rational-inverse-relation.ts';
import {calculateExactBinaryValue} from './exact-numeric-calculation.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

export const undoRationalOperation = {addition: 'subtraction', multiplication: 'division'} as const;

export function isRationalInverseRelation(value: unknown): value is RationalInverseRelationProblem {
    if (!isRecord(value) || value.kind !== 'rational-inverse-relation'
        || (value.operation !== 'addition' && value.operation !== 'multiplication')
        || !isCanonicalSignedRational(value.input) || !isCanonicalSignedRational(value.operand)
        || !isCanonicalSignedRational(value.result) || value.operand.numerator === 0) return false;
    const {operation, input, operand, result} = value;
    try {
        const forward = calculateExactBinaryValue(operation, input, operand);
        return forward.numerator === result.numerator && forward.denominator === result.denominator;
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
