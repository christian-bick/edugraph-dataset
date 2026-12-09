import type {PolynomialIdentity} from '../polynomial-form-problems.ts';
import type {PolynomialCoefficients} from '../polynomial-operation-problems.ts';
import {combinePolynomials, isPolynomial} from './polynomial-operation.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const same = (a: PolynomialCoefficients, b: PolynomialCoefficients) => a.length === b.length && a.every((value, i) => value === b[i]);

export function polynomialIdentity(left: PolynomialCoefficients, right: PolynomialCoefficients): PolynomialIdentity {
    const partialProducts = left.flatMap((coefficient, degree) => {
        if (coefficient === 0) return [];
        const term: [number, ...number[]] = [coefficient];
        for (let i = 0; i < degree; i++) term.unshift(0);
        return [{term, product: combinePolynomials(term, right, 'product')}];
    }).reverse();
    return {left, right, partialProducts};
}

export const polynomialValue = (coefficients: PolynomialCoefficients, input: number): bigint =>
    coefficients.reduceRight((sum, coefficient) => sum * BigInt(input) + BigInt(coefficient), 0n);

/** Call inside the same overflow boundary as the factor expansion. */
export function hasPolynomialIdentity(data: Record<string, unknown>, coefficients: PolynomialCoefficients): boolean {
    const id = data.identity;
    const pattern = data.structuralRewrite;
    const consequence = data.integerConsequence;
    if (!isRecord(id) || !isPolynomial(id.left) || !isPolynomial(id.right) || id.left.length < 2 || id.right.length < 2
        || !isDenseArray(id.partialProducts) || !isRecord(pattern) || !isRecord(consequence)) return false;
    if (!same(combinePolynomials(id.left, id.right, 'product'), coefficients)) return false;
    const expected = polynomialIdentity(id.left, id.right).partialProducts;
    if (expected.length !== id.partialProducts.length || !id.partialProducts.every((row, i) => isRecord(row)
        && isPolynomial(row.term) && isPolynomial(row.product)
        && same(row.term, expected[i]!.term) && same(row.product, expected[i]!.product))) return false;
    if (pattern.kind !== 'product-expansion') {
        if ((pattern.kind !== 'difference-of-squares' && pattern.kind !== 'binomial-square') || !isPolynomial(pattern.first)
            || !isPolynomial(pattern.second) || pattern.first.length === pattern.second.length
            || [pattern.first, pattern.second].some(p => p.filter(c => c !== 0).length !== 1)) return false;
        const plus = combinePolynomials(pattern.first, pattern.second, 'sum');
        const left = pattern.kind === 'binomial-square' ? plus : combinePolynomials(pattern.first, pattern.second, 'difference');
        if (!same(id.left, left) || !same(id.right, plus)) return false;
    }
    if (consequence.kind === 'perfect-square' ? !same(id.left, id.right) : consequence.kind !== 'factor-divisibility') return false;
    const example = consequence.specialization;
    if (example === null) return true;
    if (!isRecord(example) || !isSafeInteger(example.input) || !isSafeInteger(example.left)
        || !isSafeInteger(example.right) || !isSafeInteger(example.value)
        || (consequence.kind === 'factor-divisibility' && example.left === 0)) return false;
    return polynomialValue(id.left, example.input) === BigInt(example.left)
        && polynomialValue(id.right, example.input) === BigInt(example.right)
        && polynomialValue(coefficients, example.input) === BigInt(example.value);
}
