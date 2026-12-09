/** Exact Gaussian integer a + bi, represented by its two real components. */
export type GaussianCoefficient = Readonly<{real: number; imaginary: number}>;

export type ComplexNumberStructureProblem = Readonly<{
    unit: Readonly<{symbol: 'i'; square: -1}>;
    example: GaussianCoefficient;
    components: readonly ['a', 'b'];
    coefficientField: 'real';
}>;

export type ComplexArithmeticProblem = Readonly<{
    left: GaussianCoefficient;
    right: GaussianCoefficient;
    realTerms: readonly [number, number];
    imaginaryTerms: readonly [number, number];
    result: GaussianCoefficient;
}> & (
    | Readonly<{operation: 'add' | 'subtract'; additiveRight: GaussianCoefficient}>
    | Readonly<{operation: 'multiply'; products: Readonly<{ac: number; ad: number; bc: number; bd: number}>}>
);
