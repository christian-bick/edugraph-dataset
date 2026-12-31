import type {ArithmeticInverseCheckProblem, ArithmeticOperation} from '../problems.ts';
import {arithmeticTraceResult} from './arithmetic-error-trace.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const reverse = {
    addition: 'subtraction',
    subtraction: 'addition',
    multiplication: 'division',
    division: 'multiplication'
} satisfies Record<ArithmeticOperation, ArithmeticOperation>;

const isPositiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const isOperation = (value: unknown): value is ArithmeticOperation => typeof value === 'string' && Object.hasOwn(reverse, value);

export function buildArithmeticInverseCheck(operation: ArithmeticOperation, operands: readonly [number, number],
    candidate: number): ArithmeticInverseCheckProblem | undefined {
    if (!operands.every(isPositiveInteger) || !isPositiveInteger(candidate)
        || !isPositiveInteger(arithmeticTraceResult(operation, operands))) return undefined;

    const inverseOperation = reverse[operation];
    const inverseOperands = [candidate, operands[1]] as const;
    const result = arithmeticTraceResult(inverseOperation, inverseOperands);
    if (!isPositiveInteger(result)) return undefined;

    return {kind: 'arithmetic-inverse-check', operation, operands, candidate,
        inverse: {operation: inverseOperation, operands: inverseOperands, result}};
}

/** Verifies the actual reverse calculation, whether or not its result confirms the candidate. */
export function isArithmeticInverseCheckProblem(value: unknown): value is ArithmeticInverseCheckProblem {
    if (!isRecord(value) || value.kind !== 'arithmetic-inverse-check' || !isOperation(value.operation)
        || !isDenseArray(value.operands) || value.operands.length !== 2 || !isPositiveInteger(value.candidate)) return false;
    const [left, right] = value.operands;
    if (!isPositiveInteger(left) || !isPositiveInteger(right)) return false;

    const expected = buildArithmeticInverseCheck(value.operation, [left, right], value.candidate)?.inverse;
    const inverse = value.inverse;
    return !!expected && isRecord(inverse) && inverse.operation === expected.operation && inverse.result === expected.result
        && isDenseArray(inverse.operands) && inverse.operands.length === 2
        && inverse.operands[0] === expected.operands[0] && inverse.operands[1] === expected.operands[1];
}
