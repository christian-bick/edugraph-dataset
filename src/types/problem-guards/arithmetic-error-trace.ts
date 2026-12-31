import type {ArithmeticErrorRepairProblem, ArithmeticOperation, ArithmeticTraceLine} from '../problems.ts';
import {isRecord} from './values.ts';

export function arithmeticTraceResult(operation: ArithmeticOperation, [left, right]: ArithmeticTraceLine['operands']): number {
    switch (operation) {
        case 'addition': return left + right;
        case 'subtraction': return left - right;
        case 'multiplication': return left * right;
        case 'division': return left / right;
    }
}

function isPositiveInteger(value: unknown): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function isExactLine(value: unknown, operation: ArithmeticOperation): value is ArithmeticTraceLine {
    if (!isRecord(value) || !Array.isArray(value.operands) || value.operands.length !== 2 || !isPositiveInteger(value.result)) {
        return false;
    }
    const [left, right] = value.operands;
    return isPositiveInteger(left) && isPositiveInteger(right)
        && value.result === arithmeticTraceResult(operation, [left, right]);
}

function sameOperands(a: ArithmeticTraceLine, b: ArithmeticTraceLine): boolean {
    return a.operands[0] === b.operands[0] && a.operands[1] === b.operands[1];
}

/** Checks the exact arithmetic, the first loss of equivalence, and the repair and independent check. */
export function isCanonicalArithmeticErrorRepair(value: unknown): value is ArithmeticErrorRepairProblem {
    if (!isRecord(value) || value.kind !== 'arithmetic-error-trace') return false;
    const {operation, original, validRewrite, flawedRewrite, correctedRewrite, verification, defect} = value;
    if (operation !== 'addition' && operation !== 'subtraction' && operation !== 'multiplication' && operation !== 'division') {
        return false;
    }
    if (!isExactLine(original, operation) || !isExactLine(validRewrite, operation) || !isExactLine(flawedRewrite, operation)
        || !isExactLine(correctedRewrite, operation) || !isExactLine(verification, operation)) return false;
    if (validRewrite.result !== original.result || flawedRewrite.result === original.result
        || correctedRewrite.result !== original.result || verification.result !== original.result
        || sameOperands(original, validRewrite) || [original, validRewrite, correctedRewrite].some(line => sameOperands(line, verification))) {
        return false;
    }

    const [left, right] = validRewrite.operands;
    const [flawedLeft, flawedRight] = flawedRewrite.operands;
    const [correctedLeft, correctedRight] = correctedRewrite.operands;
    const [originalLeft, originalRight] = original.operands;
    const [verificationLeft, verificationRight] = verification.operands;
    if (correctedLeft !== flawedLeft) return false;

    switch (operation) {
        case 'addition': {
            const increase = flawedLeft - left;
            return defect === 'uncompensated-addend-increase' && increase > 0
                && flawedRight === right && correctedRight === right - increase && verificationLeft < originalLeft;
        }
        case 'subtraction': {
            const increase = flawedLeft - left;
            return defect === 'unmatched-minuend-increase' && increase > 0
                && flawedRight === right && correctedRight === right + increase && verificationLeft > originalLeft;
        }
        case 'multiplication':
            return defect === 'incorrect-halving-of-factor' && flawedLeft === left * 2
                && correctedRight === right / 2 && flawedRight !== correctedRight
                && verificationLeft === originalRight && verificationRight === originalLeft;
        case 'division':
            return defect === 'incorrect-halving-of-divisor' && flawedLeft === left / 2
                && correctedRight === right / 2 && flawedRight !== correctedRight;
    }
}
