/** A finite coefficient vector in ascending degree. The zero polynomial is [0]. */
export type PolynomialCoefficients = readonly [number, ...number[]];

/** The concrete example also supplies an instance of the general integer-coefficient argument. */
export type PolynomialOperationProblem = Readonly<{
    symbol: 'x' | 't' | 'u';
    left: PolynomialCoefficients;
    right: PolynomialCoefficients;
    operation: 'sum' | 'difference' | 'product';
    result: PolynomialCoefficients;
    integerExamples: readonly [number, number];
    integerResults: Readonly<{sum: number; difference: number; product: number}>;
}>;
