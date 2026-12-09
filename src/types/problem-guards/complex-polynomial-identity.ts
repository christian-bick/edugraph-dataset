import type {ComplexLinearRoot, ComplexPolynomialIdentityProblem, GaussianCoefficient} from '../complex-polynomial-identity-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

type Family = ComplexPolynomialIdentityProblem['family'];
export const complexIdentityFamilies = ['difference-of-squares', 'binomial-square', 'sum-of-cubes'] as const;

/** Specialize u = x−h and v = bi in the identity and expand in powers of x. */
export function complexPolynomialIdentity(family: Family, h: number, b: number, leading: number): ComplexPolynomialIdentityProblem {
    const coefficient = (real: number, imaginary = 0): GaussianCoefficient =>
        ({real: leading * real || 0, imaginary: leading * imaginary || 0});
    const root = (imaginary: number, radical = 0, multiplicity: 1 | 2 = 1): ComplexLinearRoot =>
        ({real: h, imaginary, radical, multiplicity});
    const common = {family, shift: h, imaginaryPart: b, leading};
    if (family === 'sum-of-cubes') return {...common, degree: 3,
        coefficients: [coefficient(-(h ** 3), -(b ** 3)), coefficient(3 * h ** 2), coefficient(-3 * h), coefficient(1)],
        roots: [root(-b), root(b / 2, b / 2), root(b / 2, -b / 2)]};
    if (family === 'binomial-square') return {...common, degree: 2,
        coefficients: [coefficient(h ** 2 - b ** 2, -2 * h * b), coefficient(-2 * h, 2 * b), coefficient(1)],
        roots: [root(-b, 0, 2)]};
    return {...common, degree: 2,
        coefficients: [coefficient(h ** 2 + b ** 2), coefficient(-2 * h), coefficient(1)],
        roots: [root(b), root(-b)]};
}

export function isComplexPolynomialIdentityProblem(value: unknown): value is ComplexPolynomialIdentityProblem {
    if (!isRecord(value) || !complexIdentityFamilies.some(family => family === value.family)
        || !isSafeInteger(value.shift) || !isSafeInteger(value.imaginaryPart) || !value.imaginaryPart
        || !isSafeInteger(value.leading) || !value.leading || !isDenseArray(value.coefficients) || !isDenseArray(value.roots)) return false;
    const expected = complexPolynomialIdentity(value.family as Family, value.shift, value.imaginaryPart, value.leading);
    return value.degree === expected.degree && value.coefficients.length === expected.coefficients.length
        && value.coefficients.every((c, i) => isRecord(c) && c.real === expected.coefficients[i]!.real && c.imaginary === expected.coefficients[i]!.imaginary)
        && value.roots.length === expected.roots.length && value.roots.every((root, i) => {
            const r = expected.roots[i]!;
            return isRecord(root) && root.real === r.real && root.radical === r.radical && root.imaginary === r.imaginary && root.multiplicity === r.multiplicity;
        });
}
