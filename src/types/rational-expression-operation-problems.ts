import type {PolynomialCoefficients} from './polynomial-operation-problems.ts';

export type RationalOperation = 'sum' | 'difference' | 'product' | 'quotient';
/** A monic polynomial factored into real linear factors. Repeated roots retain multiplicity; [] gives 1. */
export type SplitMonicPolynomial = Readonly<{roots: readonly number[]; coefficients: PolynomialCoefficients}>;
export type RationalExpressionOperand = Readonly<{numerator: SplitMonicPolynomial; denominator: SplitMonicPolynomial}>;

/** Before reduction the denominator is monic. The reduced numerator and denominator share no factor. */
export type RationalExpressionResult = Readonly<{
    rawNumerator: PolynomialCoefficients;
    rawDenominator: PolynomialCoefficients;
    cancelled: PolynomialCoefficients;
    numerator: PolynomialCoefficients;
    denominator: PolynomialCoefficients;
    /** Sorted, distinct original denominator zeros plus divisor zeros when dividing. */
    excludedInputs: readonly number[];
}>;

export type RationalExpressionOperationProblem = Readonly<{
    left: RationalExpressionOperand;
    right: RationalExpressionOperand;
    operation: RationalOperation;
    /** Scaled numerators over the least common monic denominator for addition and subtraction. */
    common: Readonly<{denominator: PolynomialCoefficients; leftNumerator: PolynomialCoefficients;
        rightNumerator: PolynomialCoefficients; negatedRightNumerator: PolynomialCoefficients}>;
    results: Readonly<Record<RationalOperation, RationalExpressionResult>>;
    /** Evaluation at a common admissible argument gives the two corresponding quotients of integers. */
    example: Readonly<{input: number; left: readonly [number, number]; right: readonly [number, number]}>;
}>;
