import type {ArithmeticOperation, RationalPartialCalculationProblem, SignedRational} from '../problems.ts';
import {calculateExactBinaryValue as calculate} from './exact-numeric-calculation.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord} from './values.ts';

type RationalPair = readonly [SignedRational, SignedRational];
const isPair = (value: unknown): value is RationalPair => isDenseArray(value)
    && value.length === 2 && value.every(isCanonicalSignedRational);
const same = (left: SignedRational, right: SignedRational): boolean =>
    left.numerator === right.numerator && left.denominator === right.denominator;

/** Repeated sums and differences reuse an intermediate. Products and quotients are worked in parallel. */
export function calculateRationalPartialSteps(operation: ArithmeticOperation, operands: RationalPair, parts: RationalPair):
    RationalPartialCalculationProblem {
    const [left, right] = operands;
    const [first, second] = parts;
    const result = calculate(operation, left, right);
    const base = {kind: 'rational-partial-calculation' as const, operands, parts, result};
    if (operation === 'addition' || operation === 'subtraction') {
        return {...base, operation, intermediate: calculate(operation, left, first)};
    }
    const calculatePart = (part: SignedRational) => operation === 'division'
        ? calculate(operation, part, right)
        : calculate(operation, left, part);
    return {...base, operation, partialResults: [calculatePart(first), calculatePart(second)]};
}

/** Validate the split, both partial steps and the recombined result on exact rational values. */
export function isRationalPartialCalculationProblem(value: unknown): value is RationalPartialCalculationProblem {
    if (!isRecord(value) || value.kind !== 'rational-partial-calculation' || !isPair(value.operands)
        || !isPair(value.parts) || !isCanonicalSignedRational(value.result)
        || value.parts.some(part => part.numerator === 0)) return false;
    const {operation, operands, parts, result} = value;
    if (operation !== 'addition' && operation !== 'subtraction' && operation !== 'multiplication' && operation !== 'division') {
        return false;
    }
    try {
        const [first, second] = parts;
        const splitOperand = operands[operation === 'division' ? 0 : 1];
        if (!same(splitOperand, calculate('addition', first, second))) return false;

        const expected = calculateRationalPartialSteps(operation, operands, parts);
        if (!same(expected.result, result)) return false;
        if ('intermediate' in expected) {
            return isCanonicalSignedRational(value.intermediate) && same(expected.intermediate, value.intermediate)
                && same(calculate(expected.operation, value.intermediate, second), result);
        }
        return isPair(value.partialResults) && value.partialResults.every((partial, index) => same(expected.partialResults[index]!, partial))
            && same(calculate('addition', value.partialResults[0], value.partialResults[1]), result);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
