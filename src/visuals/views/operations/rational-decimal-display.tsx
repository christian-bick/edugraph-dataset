import type {RationalDecimalTrace} from '../../../types/problems.ts';
import {QuotientFraction} from '../numbers/quotient-fraction.tsx';

export function rationalDecimalDigits(trace: RationalDecimalTrace): {nonrecurring: string; recurring: string} {
    const digits = trace.quotientDigits.slice(1);
    if (trace.end.kind === 'terminating') return {nonrecurring: digits.join(''), recurring: ''};
    const {fractionalStart, cycleLength} = trace.end;
    return {
        nonrecurring: digits.slice(0, fractionalStart).join(''),
        recurring: digits.slice(fractionalStart, fractionalStart + cycleLength).join('')
    };
}

export function RationalDecimalFraction({trace}: {trace: RationalDecimalTrace}) {
    const {numerator, denominator} = trace.fraction;
    return <QuotientFraction numerator={numerator} denominator={denominator} />;
}

/** Project the exact given expansion, with an overline restricted to the repeating digits. */
export function RationalDecimalNotation({trace}: {trace: RationalDecimalTrace}) {
    const {nonrecurring, recurring} = rationalDecimalDigits(trace);
    return <span className="whitespace-nowrap tabular-nums" data-role="rational-decimal-notation">
        {trace.fraction.numerator < 0 && '−'}{trace.quotientDigits[0]}.{nonrecurring}
        {recurring && <span className="overline" data-role="rational-decimal-repeating-digits">{recurring}</span>}
    </span>;
}
