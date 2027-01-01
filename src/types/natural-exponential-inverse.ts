import type {AlgebraicScalar} from './problems.ts';

/** The exact original inputs for the two real inverse compositions of ln and exp. */
export type NaturalExponentialInverseProblem = Readonly<{
    kind: 'natural-exponential-inverse-pair';
    logarithmAfterExponential: AlgebraicScalar;
    exponentialAfterLogarithm: AlgebraicScalar;
}>;
