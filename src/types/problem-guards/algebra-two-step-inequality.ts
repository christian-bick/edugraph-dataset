import type {AlgebraicInequalityProblem} from '../problems.ts';
import {addAffineScalars, divideAffineScalars, equalAffineScalars, multiplyAffineScalars, subtractAffineScalars} from './algebra-affine.ts';
import {isAlgebraicInequalityProblem, sameStatementEvidence} from './algebra-statement.ts';
import {inspectStatement} from './algebra-statement-core.ts';
import {isRecord} from './values.ts';

export type TwoStepInequalityProblem = AlgebraicInequalityProblem & Required<Pick<AlgebraicInequalityProblem, 'twoStep'>>;
type Evidence = TwoStepInequalityProblem['twoStep'];

function validDomain(data: AlgebraicInequalityProblem, {story, offset, coefficient, threshold}: Evidence): boolean {
    if (!isRecord(story)) return false;
    const {ambientDomain, context} = data;
    if (story.kind === 'relative-elevation') return context.context.kind === 'elevation' && ambientDomain.kind === 'numeric'
        && ambientDomain.values.lower === null && ambientDomain.values.upper === null && ambientDomain.values.excludedValues.length === 0;
    if (story.kind !== 'voucher-balance' || context.context.kind !== 'balance' || ambientDomain.kind !== 'finite') return false;
    // One-dollar vouchers make the face value equal to the number used. The
    // stated range covers every count from zero to the available maximum.
    const values = ambientDomain.values;
    return values.length >= 2 && values.every((value, index) => value.denominator === 1 && value.numerator === index)
        && offset.value.numerator > 0 && threshold.value.numerator > 0
        && [offset.value, coefficient.value, threshold.value].every(value => 100 % value.denominator === 0)
        && addAffineScalars(offset.value, multiplyAffineScalars(coefficient.value, values[values.length - 1]!)).numerator >= 0;
}

/** Prove the original strict comparison and its two inverse operations against the same solved domain. */
export function isTwoStepInequalityProblem(value: unknown): value is TwoStepInequalityProblem {
    try {
        if (!isAlgebraicInequalityProblem(value)) return false;
        const data: AlgebraicInequalityProblem = value;
        if (!isRecord(data.twoStep)) return false;
        const evidence = data.twoStep;
        const {original, afterOffset, coefficient, offset, threshold} = evidence;
        inspectStatement(original, value.variable, value.ambientDomain);
        inspectStatement(afterOffset, value.variable, value.ambientDomain);
        if ((original.operator !== 'less' && original.operator !== 'greater') || original.left.kind !== 'binary'
            || original.left.operation !== 'addition' || original.left.left.kind !== 'binary'
            || original.left.left.operation !== 'multiplication' || original.left.left.left.kind !== 'number'
            || original.left.left.right.kind !== 'variable' || original.left.left.right.symbolId !== value.variable.symbolId
            || original.left.right.kind !== 'number' || original.right.kind !== 'number'
            || !sameStatementEvidence(original.left.left.left, coefficient) || !sameStatementEvidence(original.left.right, offset)
            || !sameStatementEvidence(original.right, threshold) || coefficient.value.numerator === 0
            || coefficient.value.numerator === coefficient.value.denominator || offset.value.numerator === 0) return false;
        if (afterOffset.operator !== original.operator || !sameStatementEvidence(afterOffset.left, original.left.left)
            || afterOffset.right.kind !== 'number'
            || !equalAffineScalars(afterOffset.right.value, subtractAffineScalars(threshold.value, offset.value))) return false;
        const reverses = coefficient.value.numerator < 0;
        const direction = reverses ? (original.operator === 'less' ? 'greater' : 'less') : original.operator;
        return evidence.reversesOperator === reverses && value.bound.direction === direction
            && equalAffineScalars(value.bound.value, divideAffineScalars(afterOffset.right.value, coefficient.value))
            && validDomain(value, evidence);
    } catch { return false; }
}
