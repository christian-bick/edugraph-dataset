import type {NumberSystemBoundaryProblem} from '../number-system-boundary.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord, isSafeInteger} from './values.ts';

export function isNumberSystemBoundaryProblem(value: unknown): value is NumberSystemBoundaryProblem {
    if (!isRecord(value) || value.kind !== 'number-system-boundary'
        || !Array.isArray(value.operandRange) || value.operandRange.length !== 2) return false;
    const [minimum, maximum] = value.operandRange as unknown[];
    if (!isSafeInteger(minimum) || !isSafeInteger(maximum) || minimum < 1 || maximum <= minimum) return false;
    const fits = (operand: unknown): operand is number => isSafeInteger(operand) && operand >= minimum && operand <= maximum;

    if (value.operation === 'subtraction') {
        const {minuend, subtrahend, difference} = value;
        return fits(minuend) && fits(subtrahend) && minuend < subtrahend && difference === minuend - subtrahend;
    }
    if (value.operation !== 'division' || !isRecord(value.quotient)) return false;
    const {dividend, divisor, value: exact} = value.quotient;
    return fits(dividend) && fits(divisor) && dividend < divisor && isCanonicalSignedRational(exact)
        && exact.numerator > 0 && exact.numerator < exact.denominator
        && BigInt(dividend) * BigInt(exact.denominator) === BigInt(divisor) * BigInt(exact.numerator);
}
