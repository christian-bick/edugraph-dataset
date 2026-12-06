import type {RationalOperationContextProblem, SignedRational} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

const isNonzero = (value: unknown): value is SignedRational => isCanonicalSignedRational(value) && value.numerator !== 0;

export function isRationalOperationContextProblem(value: unknown): value is RationalOperationContextProblem {
    if (!isRecord(value) || value.kind !== 'rational-operation-context' || !isRecord(value.context)) return false;
    const {operation, context, change} = value;
    if (!isNonzero(change)) return false;
    const measurement = (context.kind === 'temperature' && context.reference === 'celsius-zero' && context.unit === 'degrees-celsius')
        || (context.kind === 'elevation' && context.reference === 'sea-level' && context.unit === 'meters');
    if (operation === 'addition') {
        const {start, end} = value;
        const balance = context.kind === 'balance' && context.reference === 'settled-balance' && context.unit === 'dollars';
        if (!(measurement || balance) || !isNonzero(start) || !isNonzero(end)
            || Math.min(start.numerator, change.numerator, end.numerator) >= 0) return false;
        const startDenominator = BigInt(start.denominator);
        const changeDenominator = BigInt(change.denominator);
        const endDenominator = BigInt(end.denominator);
        return (BigInt(start.numerator) * changeDenominator + BigInt(change.numerator) * startDenominator) * endDenominator
            === BigInt(end.numerator) * startDenominator * changeDenominator;
    }
    if (!measurement || (operation !== 'multiplication' && operation !== 'division')) return false;
    const {rate, elapsedHours} = value;
    return isNonzero(rate) && rate.numerator < 0 && isNonzero(elapsedHours) && elapsedHours.numerator > 0
        && BigInt(rate.numerator) * BigInt(elapsedHours.numerator) * BigInt(change.denominator)
            === BigInt(change.numerator) * BigInt(rate.denominator) * BigInt(elapsedHours.denominator);
}
