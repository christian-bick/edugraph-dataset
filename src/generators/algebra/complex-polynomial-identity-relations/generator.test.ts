import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {complexIdentityFamilies, complexPolynomialIdentity, isComplexPolynomialIdentityProblem} from '../../../types/problem-guards/complex-polynomial-identity.ts';
import generator from './generator.ts';

// Exact arithmetic in the basis 1, √3, i, i√3 independently expands the supplied linear factors.
type NumberField = [number, number, number, number];
const zero = (): NumberField => [0, 0, 0, 0];
const plus = (a: NumberField, b: NumberField): NumberField => [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]];
function times(a: NumberField, b: NumberField) {
    const result = zero();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        result[i ^ j]! += a[i]! * b[j]! * ((i & j & 1) ? 3 : 1) * ((i & j & 2) ? -1 : 1);
    }
    return result;
}

it('exactly reconstructs every bounded polynomial from its linear factors, including multiplicity', () => {
    for (const family of complexIdentityFamilies) for (const h of [-2, -1, 0, 1, 2]) {
        const parts = family === 'sum-of-cubes' ? [-4, -2, 2, 4] : [-3, -2, -1, 1, 2, 3];
        for (const b of parts) for (const a of [-2, -1, 1, 2, 3]) {
            const data = complexPolynomialIdentity(family, h, b, a);
            expect(isComplexPolynomialIdentityProblem(data)).toBe(true);
            let coefficients: NumberField[] = [[a, 0, 0, 0]];
            for (const root of data.roots) for (let count = 0; count < root.multiplicity; count++) {
                const minusRoot: NumberField = [-root.real, -root.radical, -root.imaginary, 0];
                const product = Array.from({length: coefficients.length + 1}, zero);
                for (const [k, c] of coefficients.entries()) {
                    product[k] = plus(product[k]!, times(c, minusRoot));
                    product[k + 1] = plus(product[k + 1]!, c);
                }
                coefficients = product;
            }
            expect(coefficients).toEqual(data.coefficients.map(c => [c.real, 0, c.imaginary, 0]));
            expect(coefficients.length - 1).toBe(data.degree);
        }
    }
});

it.each([...complexIdentityFamilies, 'complete-factorization'] as const)('generates valid and reproducible %s data', relation => {
    const families = new Set(), multiplicities = new Set();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const first = generator.generate({relation});
        expect(isComplexPolynomialIdentityProblem(first.data)).toBe(true);
        setSeed(seed);
        expect(generator.generate({relation})).toEqual(first);
        families.add(first.data.family);
        multiplicities.add(first.data.roots[0]!.multiplicity);
    }
    expect(families.size).toBe(relation === 'complete-factorization' ? 3 : 1);
    if (relation === 'complete-factorization') expect(multiplicities).toEqual(new Set([1, 2]));
});

it('rejects missing profiles and detects invalid completeness witnesses', () => {
    expect(() => generator.generate({})).toThrow();
    expect(() => generator.generate({relation: 'unsupported'} as never)).toThrow();
    const data = generator.generate({relation: 'sum-of-cubes'}).data;
    expect(isComplexPolynomialIdentityProblem({...data, roots: data.roots.slice(0, 2)})).toBe(false);
    expect(isComplexPolynomialIdentityProblem({...data, imaginaryPart: 0})).toBe(false);
});
