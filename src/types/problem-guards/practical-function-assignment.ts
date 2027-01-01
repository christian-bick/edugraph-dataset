import type {PracticalFunctionAssignmentProblem} from '../practical-function-assignment.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isPositiveCount = (value: unknown): value is number =>
    isSafeInteger(value) && value > 0 && value <= 1000;

export function isPracticalFunctionAssignment(value: unknown): value is PracticalFunctionAssignmentProblem {
    if (!isRecord(value) || value.kind !== 'practical-function-assignment' || !isPositiveCount(value.coefficient)
        || !isDenseArray(value.inputs) || value.inputs.length !== 3 || !value.inputs.every(isPositiveCount)
        || new Set(value.inputs).size !== value.inputs.length) return false;
    const {model, intercept, coefficient, inputs} = value;
    if (model === 'affine') return isPositiveCount(intercept);
    if (model === 'direct') return intercept === 0;
    return model === 'inverse' && intercept === 0 && inputs.every(input => coefficient % input === 0);
}
