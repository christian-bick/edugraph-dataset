import type {PolynomialCoefficients} from './polynomial-operation-problems.ts';

export type PolynomialFactor =
    | Readonly<{kind: 'linear'; root: number; multiplicity: number}>
    | Readonly<{kind: 'positive-quadratic'; linear: number; constant: number; discriminant: number; multiplicity: number}>;

/** The two component polynomials are A and B in A²−B² or (A+B)². */
export type PolynomialStructuralRewrite = Readonly<{kind: 'product-expansion'}>
    | Readonly<{kind: 'difference-of-squares' | 'binomial-square'; first: PolynomialCoefficients; second: PolynomialCoefficients}>;

export type PolynomialIdentity = Readonly<{
    left: PolynomialCoefficients;
    right: PolynomialCoefficients;
    /** In descending power order, one row for every nonzero term of the left factor. */
    partialProducts: readonly Readonly<{term: PolynomialCoefficients; product: PolynomialCoefficients}>[];
}>;

export type PolynomialIntegerInstance = Readonly<{input: number; left: number; right: number; value: number}>;

/** Factors and expanded coefficients describe the same polynomial over the real numbers. */
export type PolynomialFormsProblem = Readonly<{
    symbol: 'x' | 't' | 'u';
    domain: 'real';
    /** The coefficient multiplying the product of the monic factors. */
    leadingCoefficient: number;
    factors: readonly [PolynomialFactor, ...PolynomialFactor[]];
    coefficients: PolynomialCoefficients;
    /** Distinct real zeros in increasing order; multiplicities are recorded on the linear factors. */
    realZeros: readonly number[];
    sourceForm: 'expanded' | 'factored';
    identity: PolynomialIdentity;
    structuralRewrite: PolynomialStructuralRewrite;
    integerConsequence: Readonly<{
        kind: 'factor-divisibility' | 'perfect-square';
        /** A supplied integer specialization; null leaves the relationship general. */
        specialization: PolynomialIntegerInstance | null;
    }>;
}>;
