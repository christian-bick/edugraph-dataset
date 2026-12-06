import type {DecimalStandardDivisionStep} from '../../types/problems.ts';

type DecimalDivisionDigits = Readonly<{
    sourceDigits: readonly number[];
    decimalIndex: number;
    firstColumn: number;
    divisor: bigint;
}>;

/** Work one quotient place exactly while retaining original and appended source columns. */
export function decimalDivisionStep({sourceDigits, decimalIndex, firstColumn, divisor}: DecimalDivisionDigits,
    endColumnIndex: number, previousRemainder: bigint, safeNumber: (value: bigint) => number): DecimalStandardDivisionStep {
    const broughtDownDigits = endColumnIndex === firstColumn ? sourceDigits.slice(0, firstColumn + 1)
        : [endColumnIndex < sourceDigits.length ? sourceDigits[endColumnIndex]! : 0];
    const partial = previousRemainder * 10n ** BigInt(broughtDownDigits.length) + BigInt(broughtDownDigits.join(''));
    const quotientDigit = partial / divisor;
    const product = divisor * quotientDigit;
    const remainder = partial - product;
    return {endColumnIndex, quotientPlaceExponent: decimalIndex - 1 - endColumnIndex,
        source: endColumnIndex < sourceDigits.length ? 'original' : 'extension-zero',
        previousRemainder: safeNumber(previousRemainder), broughtDownDigits,
        partialDividend: safeNumber(partial), quotientDigit: Number(quotientDigit),
        product: safeNumber(product), remainder: safeNumber(remainder)};
}
