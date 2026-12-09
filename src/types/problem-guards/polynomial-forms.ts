import type {PolynomialFactor, PolynomialFormsProblem} from '../polynomial-form-problems.ts';
import type {PolynomialCoefficients} from '../polynomial-operation-problems.ts';
import {combinePolynomials, isPolynomial} from './polynomial-operation.ts';
import {hasPolynomialIdentity} from './polynomial-identity.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export function factorCoefficients(factor: PolynomialFactor): PolynomialCoefficients {
    if (factor.kind === 'positive-quadratic') return [factor.constant, factor.linear, 1];
    return [factor.root === 0 ? 0 : -factor.root, 1];
}

export function expandPolynomialFactors(leadingCoefficient: number, factors: readonly PolynomialFactor[]): PolynomialCoefficients {
    let coefficients: PolynomialCoefficients = [leadingCoefficient];
    for (const factor of factors) {
        const monic = factorCoefficients(factor);
        for (let count = 0; count < factor.multiplicity; count++) {
            coefficients = combinePolynomials(coefficients, monic, 'product');
        }
    }
    return coefficients;
}

function isFactor(value: unknown): value is PolynomialFactor {
    if (!isRecord(value) || !isSafeInteger(value.multiplicity) || value.multiplicity < 1) return false;
    if (value.kind === 'linear') return isSafeInteger(value.root);
    if (value.kind !== 'positive-quadratic' || !isSafeInteger(value.linear) || !isSafeInteger(value.constant)
        || !isSafeInteger(value.discriminant) || value.discriminant >= 0) return false;
    return BigInt(value.discriminant) === BigInt(value.linear) ** 2n - 4n * BigInt(value.constant);
}

export function isPolynomialFormsProblem(value: unknown): value is PolynomialFormsProblem {
    if (!isRecord(value) || (value.symbol !== 'x' && value.symbol !== 't' && value.symbol !== 'u')
        || value.domain !== 'real' || (value.sourceForm !== 'factored' && value.sourceForm !== 'expanded')
        || !isSafeInteger(value.leadingCoefficient) || value.leadingCoefficient === 0
        || !isDenseArray(value.factors) || !value.factors.length || !value.factors.every(isFactor)
        || !isPolynomial(value.coefficients) || !isDenseArray(value.realZeros) || !value.realZeros.every(isSafeInteger)) return false;
    const factors = value.factors;
    const degree = factors.reduce((sum, factor) => sum + factor.multiplicity * (factor.kind === 'linear' ? 1 : 2), 0);
    if (degree !== value.coefficients.length - 1
        || new Set(factors.map(factor => JSON.stringify(factorCoefficients(factor)))).size !== factors.length) return false;
    const roots = factors.flatMap(factor => factor.kind === 'linear' ? [factor.root] : []).sort((a, b) => a - b);
    if (roots.length !== value.realZeros.length || !value.realZeros.every((root, index) => root === roots[index])) return false;
    try {
        const expanded = expandPolynomialFactors(value.leadingCoefficient, factors);
        return value.coefficients.every((coefficient, degree) => coefficient === expanded[degree])
            && hasPolynomialIdentity(value, value.coefficients);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
