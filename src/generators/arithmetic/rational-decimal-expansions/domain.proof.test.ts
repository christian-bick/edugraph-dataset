import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {isRationalDecimalExpansionProblem} from '../../../types/problem-guards/rational-decimal-expansion.ts';
import type {RationalDecimalTrace} from '../../../types/problems.ts';
import {buildRationalDecimalExpansion, decimalExpansionPairs} from './domain.ts';

const range = createCanonicalNumericRange(100);

function exactPlaceValue(trace: RationalDecimalTrace): void {
    const {fraction, quotientDigits, steps, end} = trace;
    const unsignedDigits = quotientDigits.slice(1).join('');
    const coefficient = BigInt(unsignedDigits);
    const remainderValues = steps.map(step => step.remainder);
    expect(new Set(remainderValues.slice(0, -1)).size).toBe(steps.length - 1);
    expect(remainderValues.slice(0, -1)).not.toContain(0);
    if (end.kind === 'terminating') {
        expect(remainderValues.at(-1)).toBe(0);
        expect(coefficient * BigInt(fraction.denominator))
            .toBe(BigInt(Math.abs(fraction.numerator)) * 10n ** BigInt(unsignedDigits.length));
        expect(unsignedDigits.length).toBeLessThanOrEqual(4);
        return;
    }
    const {cycleLength, fractionalStart, repeatedRemainder} = end;
    expect(fractionalStart).toBeGreaterThan(0);
    expect(fractionalStart).toBeLessThanOrEqual(2);
    expect(cycleLength).toBe(1);
    expect(unsignedDigits.length).toBe(fractionalStart + cycleLength);
    expect(remainderValues.at(-1)).toBe(repeatedRemainder);
    expect(remainderValues.indexOf(repeatedRemainder)).toBe(fractionalStart);
    const prefix = BigInt(unsignedDigits.slice(0, fractionalStart));
    const modulus = 10n ** BigInt(cycleLength) - 1n;
    expect((coefficient - prefix) * BigInt(fraction.denominator))
        .toBe(BigInt(Math.abs(fraction.numerator)) * modulus * 10n ** BigInt(fractionalStart));
}

it('proves range, signs, quotient places, exact digit values and stopping evidence for every supported pair', () => {
    const coveredTerminatingDigits = new Set<number>();
    const coveredRecurringPrefixes = new Set<number>();
    for (const pair of decimalExpansionPairs) {
        const positive = buildRationalDecimalExpansion(pair, 1);
        const negative = buildRationalDecimalExpansion(pair, -1);
        for (const data of [positive, negative]) {
            const expectedSign = data === positive ? 1 : -1;
            expect(isRationalDecimalExpansionProblem(data)).toBe(true);
            const traces = [data.terminating, data.recurring];
            const inputs = traces.flatMap(({fraction}) => [fraction.numerator, fraction.denominator]);
            const work = traces.flatMap(({steps}) => steps.flatMap(step =>
                [step.previousRemainder, step.partialDividend, step.quotientDigit, step.product, step.remainder]));
            expect(hasCanonicalRangeWitness(inputs, range)).toBe(true);
            expect(hasCanonicalRangeWitness([...inputs, ...work], range)).toBe(true);
            for (const trace of traces) {
                expect(Math.sign(trace.fraction.numerator)).toBe(expectedSign);
                expect(Math.abs(trace.fraction.numerator)).toBeLessThan(trace.fraction.denominator);
                expect(trace.quotientDigits[0]).toBe(0);
                expect(trace.steps.map(step => step.quotientPlaceExponent)).toEqual(trace.steps.map((_, index) => 0 - index));
                exactPlaceValue(trace);
            }
            coveredTerminatingDigits.add(data.terminating.quotientDigits.length - 1);
            coveredRecurringPrefixes.add(data.recurring.end.fractionalStart);
        }
        for (const behavior of ['terminating', 'recurring'] as const) {
            expect(negative[behavior]).toEqual({...positive[behavior],
                fraction: {...positive[behavior].fraction, numerator: -positive[behavior].fraction.numerator}});
        }
    }
    expect(coveredTerminatingDigits).toEqual(new Set([1, 2, 3, 4]));
    expect(coveredRecurringPrefixes).toEqual(new Set([1, 2]));
});
