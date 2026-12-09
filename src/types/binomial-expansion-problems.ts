/** A positive power of two monomials, with exact coefficient and exponent witnesses. */
export type BinomialExpansionProblem = Readonly<{
    power: number;
    first: Readonly<{coefficient: number; symbol: 'x'}>;
    second: Readonly<{coefficient: number; symbol: 'y'}>;
    terms: readonly Readonly<{
        index: number;
        binomialCoefficient: number;
        firstExponent: number;
        secondExponent: number;
        coefficient: number;
    }>[];
}>;
