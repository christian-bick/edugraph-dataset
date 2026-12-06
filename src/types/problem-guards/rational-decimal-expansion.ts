import type {RationalDecimalExpansionProblem, RationalDecimalTrace} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

function isTrace(value: unknown): value is RationalDecimalTrace {
    if (!isRecord(value) || !isCanonicalSignedRational(value.fraction) || !isRecord(value.end)
        || !Array.isArray(value.steps) || !Array.isArray(value.sourceDigits) || !Array.isArray(value.quotientDigits)) return false;
    const {fraction, steps, sourceDigits, quotientDigits, end} = value;
    const numerator = Math.abs(fraction.numerator);
    const digits = Array.from(String(numerator), Number);
    if (numerator === 0 || numerator >= fraction.denominator || sourceDigits.length !== digits.length
        || !digits.every((digit, index) => sourceDigits[index] === digit) || value.decimalIndex !== digits.length
        || value.quotientStartColumn !== digits.length - 1 || steps.length !== quotientDigits.length || quotientDigits[0] !== 0) return false;

    const denominator = BigInt(fraction.denominator);
    const firstOccurrence = new Map<bigint, number>();
    let remainder = 0n;
    for (let index = 0; index < steps.length; index++) {
        const step: unknown = steps[index];
        const first = index === 0;
        const expectedDigits = first ? digits : [0];
        const partial = first ? BigInt(numerator) : remainder * 10n;
        const quotient = partial / denominator;
        const product = quotient * denominator;
        const next = partial - product;
        if (!isRecord(step) || !Array.isArray(step.broughtDownDigits)) return false;
        const broughtDownDigits = step.broughtDownDigits;
        if (broughtDownDigits.length !== expectedDigits.length || !expectedDigits.every((digit, digitIndex) => broughtDownDigits[digitIndex] === digit)
            || step.endColumnIndex !== digits.length - 1 + index || step.quotientPlaceExponent !== -index
            || step.source !== (first ? 'original' : 'extension-zero') || step.previousRemainder !== Number(remainder)
            || step.partialDividend !== Number(partial) || step.quotientDigit !== Number(quotient)
            || quotientDigits[index] !== Number(quotient) || step.product !== Number(product) || step.remainder !== Number(next)
            || partial > BigInt(Number.MAX_SAFE_INTEGER)) return false;
        const last = index === steps.length - 1;
        if (next === 0n) return last && end.kind === 'terminating';
        const start = firstOccurrence.get(next);
        if (start !== undefined) return last && end.kind === 'recurring' && end.fractionalStart === start
            && end.cycleLength === index - start && end.repeatedRemainder === Number(next);
        firstOccurrence.set(next, index);
        remainder = next;
    }
    return false;
}

export function isRationalDecimalExpansionProblem(value: unknown): value is RationalDecimalExpansionProblem {
    if (!isRecord(value) || value.kind !== 'rational-decimal-expansions' || value.base !== 10) return false;
    const {terminating, recurring} = value;
    return isTrace(terminating) && terminating.end.kind === 'terminating' && isTrace(recurring) && recurring.end.kind === 'recurring'
        && (terminating.fraction.numerator < 0) === (recurring.fraction.numerator < 0);
}
