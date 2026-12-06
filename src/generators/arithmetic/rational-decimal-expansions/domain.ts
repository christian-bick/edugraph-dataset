import {GeneratorValidationError} from '../../../lib/errors.ts';
import type {
    DecimalFractionConversion, DecimalStandardDivisionStep, RationalDecimalExpansionProblem,
    RationalDecimalTrace, SignedRational
} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {decimalDivisionStep} from '../decimal-division-step-helpers.ts';

type FractionParts = readonly [numerator: number, denominator: number];
type FractionPair = readonly [terminating: FractionParts, recurring: FractionParts];

// Every pair has a denominator above 20 in the prompt. All work fits 100,
// including the partial dividends obtained when the next zero is brought down.
export const decimalExpansionPairs = [
    [[1, 2], [1, 30]], [[3, 8], [7, 30]], [[1, 16], [1, 45]], [[1, 25], [5, 12]],
    [[3, 25], [5, 6]], [[6, 25], [1, 12]], [[8, 25], [2, 15]], [[1, 50], [7, 12]],
    [[1, 100], [1, 6]], [[5, 16], [1, 90]]
] as const satisfies readonly FractionPair[];

function traceFraction(fraction: SignedRational): RationalDecimalTrace {
    const sourceDigits = Array.from(String(Math.abs(fraction.numerator)), Number);
    const decimalIndex = sourceDigits.length;
    const firstColumn = decimalIndex - 1;
    const digits = {sourceDigits, decimalIndex, firstColumn, divisor: BigInt(fraction.denominator)};
    const first = decimalDivisionStep(digits, firstColumn, 0n, Number);
    const steps: [DecimalStandardDivisionStep, ...DecimalStandardDivisionStep[]] = [first];
    const quotientDigits: [0, ...number[]] = [0];
    const trace = {fraction, sourceDigits, decimalIndex, quotientStartColumn: firstColumn, quotientDigits, steps};
    const firstOccurrence = new Map<number, number>([[first.remainder, 0]]);
    let remainder = first.remainder;

    for (let fractionalPlace = 1; fractionalPlace <= fraction.denominator; fractionalPlace++) {
        const step = decimalDivisionStep(digits, firstColumn + fractionalPlace, BigInt(remainder), Number);
        steps.push(step);
        quotientDigits.push(step.quotientDigit);
        remainder = step.remainder;
        if (remainder === 0) return {...trace, end: {kind: 'terminating'}};
        const start = firstOccurrence.get(remainder);
        if (start !== undefined) return {...trace, end: {kind: 'recurring', fractionalStart: start,
            cycleLength: fractionalPlace - start, repeatedRemainder: remainder}};
        firstOccurrence.set(remainder, fractionalPlace);
    }
    throw new GeneratorValidationError('rational-decimal-expansions', 'The expansion must terminate or repeat a remainder.');
}

export function buildRationalDecimalExpansion([finite, repeating]: FractionPair, sign: 1 | -1): RationalDecimalExpansionProblem {
    const terminating = traceFraction(makeSignedRational(sign * finite[0], finite[1]));
    const recurring = traceFraction(makeSignedRational(sign * repeating[0], repeating[1]));
    if (terminating.end.kind !== 'terminating' || recurring.end.kind !== 'recurring' || recurring.end.fractionalStart === 0) {
        throw new GeneratorValidationError('rational-decimal-expansions',
            'Choose one terminating expansion and one recurring expansion with a nonrepeating prefix.');
    }
    return {kind: 'rational-decimal-expansions', base: 10, terminating: {...terminating, end: terminating.end},
        recurring: {...recurring, end: recurring.end}};
}

export const fractionConversionPairs = [
    [[1, 25], [1, 33]], [[3, 25], [1, 11]], [[1, 50], [1, 12]],
    [[1, 100], [5, 6]], [[1, 4], [2, 33]], [[3, 4], [2, 15]]
] as const satisfies readonly FractionPair[];

function shiftingWitness(trace: RationalDecimalTrace): DecimalFractionConversion {
    const {end, quotientDigits, fraction} = trace;
    const multiplier = 10 ** (end.kind === 'terminating' ? quotientDigits.length - 1 : end.cycleLength);
    const denominatorBeforeReduction = end.kind === 'terminating' ? multiplier : multiplier - 1;
    const numerator = BigInt(fraction.numerator) * BigInt(denominatorBeforeReduction);
    const denominator = BigInt(fraction.denominator);
    // The chosen shift cancels the cycle, leaving an exact decimal with at most two fractional digits.
    const hundredths = numerator * 100n / denominator;
    if (numerator * 100n % denominator !== 0n) {
        throw new GeneratorValidationError('rational-decimal-expansions', 'The shifted difference must terminate within two places.');
    }
    return {
        multiplier,
        numeratorBeforeReduction: (Number(hundredths) / 100).toString(),
        denominatorBeforeReduction
    };
}

export function buildFractionConversion([finite, repeating]: FractionPair, sign: 1 | -1): RationalDecimalExpansionProblem {
    const terminating = traceFraction(makeSignedRational(sign * finite[0], finite[1]));
    const recurring = traceFraction(makeSignedRational(sign * repeating[0], repeating[1]));
    if (terminating.end.kind !== 'terminating' || recurring.end.kind !== 'recurring') {
        throw new GeneratorValidationError('rational-decimal-expansions', 'Expected terminating and recurring expansions.');
    }
    return {
        kind: 'rational-decimal-expansions', base: 10,
        terminating: {...terminating, end: terminating.end},
        recurring: {...recurring, end: recurring.end},
        conversion: {terminating: shiftingWitness(terminating), recurring: shiftingWitness(recurring)}
    };
}
