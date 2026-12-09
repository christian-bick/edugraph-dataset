import type {GaussianCoefficient} from './complex-number-problems.ts';
export type {GaussianCoefficient} from './complex-number-problems.ts';

/** Every root in these families has the form real + radical × √3 + imaginary × i. */
export type ComplexLinearRoot = Readonly<GaussianCoefficient & {radical: number; multiplicity: 1 | 2}>;

export type ComplexPolynomialIdentityProblem = Readonly<{
    family: 'difference-of-squares' | 'binomial-square' | 'sum-of-cubes';
    /** In the identity u = x − shift and v = imaginaryPart × i. */
    shift: number;
    imaginaryPart: number;
    leading: number;
    degree: 2 | 3;
    coefficients: readonly GaussianCoefficient[];
    roots: readonly ComplexLinearRoot[];
}>;
