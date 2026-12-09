import type {PolynomialCoefficients} from './polynomial-operation-problems.ts';

/** Subtract divisor × quotientTerm from before to obtain after; degrees strictly decrease. */
export type PolynomialDivisionStep = Readonly<{
    before: PolynomialCoefficients;
    quotientTerm: PolynomialCoefficients;
    subtrahend: PolynomialCoefficients;
    after: PolynomialCoefficients;
}>;

/** Both divisions concern the same dividend over Q. The rational expression is evaluated over R. */
export type PolynomialDivisionProblem = Readonly<{
    dividend: PolynomialCoefficients;
    divisor: PolynomialCoefficients;
    quotient: PolynomialCoefficients;
    remainder: PolynomialCoefficients;
    steps: readonly [PolynomialDivisionStep, ...PolynomialDivisionStep[]];
    /** Complete real roots of the original divisor, recorded even when factors cancel. */
    roots: readonly [Readonly<{value: number; multiplicity: 1 | 2}>, ...Readonly<{value: number; multiplicity: 1 | 2}>[]];
    /** dividend = (x − input) × quotient + valueAtInput, including the zero-remainder case. */
    linear: Readonly<{input: number; quotient: PolynomialCoefficients; valueAtInput: number}>;
}>;
