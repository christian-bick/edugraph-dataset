import type {GaussianCoefficient} from './complex-number-problems.ts';

export type ComplexConjugateProblem = Readonly<{
    operation: 'conjugate' | 'modulus' | 'quotient';
    number: GaussianCoefficient;
    conjugate: GaussianCoefficient;
    dividend: GaussianCoefficient;
    adjustedDividend: GaussianCoefficient;
    modulusSquared: number;
}>;
