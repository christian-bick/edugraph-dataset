import type {NumericalPowerExpressionSyntaxProblem} from '../problems.ts';
import {isCoordinateNotation} from './coordinate.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord as record, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

const keys = (value: Record<string, unknown>, allowed: readonly string[]) =>
    Object.keys(value).every(key => allowed.includes(key));

/** Validates literal syntax without evaluating a power or requiring calculated metadata. */
export function isNumericalPowerExpressionSyntaxProblem(value: unknown): value is NumericalPowerExpressionSyntaxProblem {
    try {
        if (!record(value) || !keys(value, ['kind', 'expression']) || value.kind !== 'numerical-power-expression-syntax'
            || !record(value.expression)) return false;
        const expression = value.expression;
        if (!keys(expression, ['id', 'kind', 'base', 'exponent']) || expression.kind !== 'power' || !isTrimmedNonemptyString(expression.id) || !record(expression.base)
            || !isSafeInteger(expression.exponent) || expression.exponent < 0) return false;
        const base = expression.base;
        return keys(base, ['id', 'kind', 'value', 'notation']) && base.kind === 'number' && isTrimmedNonemptyString(base.id) && base.id !== expression.id
            && isCanonicalSignedRational(base.value) && isCoordinateNotation(base.value, base.notation)
            && !(base.value.numerator === 0 && expression.exponent === 0);
    } catch {
        return false;
    }
}
