export const numericProfiles = ['proper', 'improper', 'nonzero', 'zero'] as const;
export type QuotientNumericProfile = typeof numericProfiles[number];

/** All original fraction-notation draws, partitioned by their displayed quotient. */
export function fractionNotationPairs(magnitude: 'proper' | 'improper'): readonly (readonly [number, number])[] {
    return Array.from({length: 6}, (_, index) => index + 1).flatMap(numerator =>
        Array.from({length: 5}, (_, index) => index + 2)
            .filter(denominator => (numerator < denominator) === (magnitude === 'proper'))
            .map(denominator => [numerator, denominator] as const));
}
