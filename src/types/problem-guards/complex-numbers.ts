import type {ComplexArithmeticProblem, ComplexNumberStructureProblem, GaussianCoefficient} from '../complex-number-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isGaussian = (value: unknown): value is GaussianCoefficient =>
    isRecord(value) && isSafeInteger(value.real) && isSafeInteger(value.imaginary);
const equal = (value: unknown, z: GaussianCoefficient) => isGaussian(value) && value.real === z.real && value.imaginary === z.imaginary;

export function isComplexNumberStructureProblem(value: unknown): value is ComplexNumberStructureProblem {
    return isRecord(value) && isRecord(value.unit) && value.unit.symbol === 'i' && value.unit.square === -1
        && isGaussian(value.example) && value.coefficientField === 'real'
        && isDenseArray(value.components) && value.components.length === 2 && value.components[0] === 'a' && value.components[1] === 'b';
}

export function complexArithmetic(operation: ComplexArithmeticProblem['operation'], left: GaussianCoefficient, right: GaussianCoefficient): ComplexArithmeticProblem {
    const {real: a, imaginary: b} = left, {real: c, imaginary: d} = right;
    if (operation === 'multiply') {
        const products = {ac: a * c, ad: a * d, bc: b * c, bd: b * d};
        return {operation, left, right, products, realTerms: [products.ac, -products.bd], imaginaryTerms: [products.ad, products.bc],
            result: {real: products.ac - products.bd, imaginary: products.ad + products.bc}};
    }
    const additiveRight = operation === 'subtract' ? {real: -c, imaginary: -d} : right;
    return {operation, left, right, additiveRight, realTerms: [a, additiveRight.real], imaginaryTerms: [b, additiveRight.imaginary],
        result: {real: a + additiveRight.real, imaginary: b + additiveRight.imaginary}};
}

export function isComplexArithmeticProblem(value: unknown): value is ComplexArithmeticProblem {
    if (!isRecord(value) || !isGaussian(value.left) || !isGaussian(value.right)
        || (value.operation !== 'add' && value.operation !== 'subtract' && value.operation !== 'multiply')) return false;
    const expected = complexArithmetic(value.operation, value.left, value.right);
    const samePair = (pair: unknown, [a, b]: readonly [number, number]) => isDenseArray(pair) && pair.length === 2 && pair[0] === a && pair[1] === b;
    if (!samePair(value.realTerms, expected.realTerms) || !samePair(value.imaginaryTerms, expected.imaginaryTerms) || !equal(value.result, expected.result)) return false;
    if (expected.operation !== 'multiply') return equal(value.additiveRight, expected.additiveRight);
    const products = value.products;
    return isRecord(products) && Object.entries(expected.products).every(([key, n]) => products[key] === n);
}
