import type {PolynomialCoefficients as Polynomial} from '../polynomial-operation-problems.ts';
import type {OriginalDomain, RadicalEquationData, RationalEquationData, RestrictedDomainEquationProblem, RestrictedEquation} from '../restricted-domain-equation-problems.ts';
import {combinePolynomials, isPolynomial} from './polynomial-operation.ts';
import {evaluatePolynomialAt, splitPolynomial} from './rational-expression-operation.ts';
import {rationalDivisor} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const unique = (roots: readonly number[]) => [...new Set(roots)].sort((a, b) => a - b);
const originalSolutions = (checks: readonly {input: number; accepted: boolean}[]) => checks.filter(c => c.accepted).map(c => c.input);
const linearFactor = (root: number) => splitPolynomial([root]).coefficients;

export function rationalEquation(leftNumerator: Polynomial, rightNumerator: Polynomial, pole: number,
    sharedDenominator: boolean, rootsWithMultiplicity: readonly number[]): RationalEquationData {
    const denominator = linearFactor(pole);
    const clearedRight = sharedDenominator ? rightNumerator : combinePolynomials(rightNumerator, denominator, 'product');
    const transformed = combinePolynomials(leftNumerator, clearedRight, 'difference');
    const checks = unique(rootsWithMultiplicity).map(input => {
        const leftDenominator = evaluatePolynomialAt(denominator, input);
        const rightDenominator = sharedDenominator ? leftDenominator : 1;
        const left = evaluatePolynomialAt(leftNumerator, input), right = evaluatePolynomialAt(rightNumerator, input);
        return {input, leftNumerator: left, leftDenominator, rightNumerator: right, rightDenominator,
            accepted: leftDenominator !== 0 && BigInt(left) * BigInt(rightDenominator) === BigInt(right) * BigInt(leftDenominator)};
    });
    return {kind: 'rational', leftNumerator, rightNumerator, pole, sharedDenominator, clearedRight,
        domain: {kind: 'exclude', input: pole}, rootsWithMultiplicity, transformed, checks, solutions: originalSolutions(checks)};
}

function radicalDomain(index: number, radicand: Polynomial): OriginalDomain {
    if (index === 3) return {kind: 'all-real'};
    const slope = radicand[1]!;
    const denominator = BigInt(Math.abs(slope));
    const numerator = BigInt(radicand[0]) * (slope > 0 ? -1n : 1n);
    const divisor = rationalDivisor(numerator, denominator);
    return {kind: slope > 0 ? 'at-least' : 'at-most', numerator: Number(numerator / divisor), denominator: Number(denominator / divisor)};
}

export function radicalEquation(index: 2 | 3 | 4, radicand: Polynomial, isolatedRight: Polynomial, shift: number,
    rootsWithMultiplicity: readonly number[]): RadicalEquationData {
    const originalRight = combinePolynomials(isolatedRight, [shift], 'sum');
    let poweredRight: Polynomial = [1];
    for (let i = 0; i < index; i++) poweredRight = combinePolynomials(poweredRight, isolatedRight, 'product');
    const transformed = combinePolynomials(poweredRight, radicand, 'difference');
    const checks = unique(rootsWithMultiplicity).map(input => {
        const isolated = evaluatePolynomialAt(isolatedRight, input);
        // At a root of the transformed equation the radicand is exactly isolated^index.
        const principalRoot = index === 3 ? isolated : Math.abs(isolated);
        const originalLeft = combinePolynomials([principalRoot], [shift], 'sum')[0];
        const right = evaluatePolynomialAt(originalRight, input);
        return {input, radicand: evaluatePolynomialAt(radicand, input), isolatedRight: isolated,
            principalRoot, originalLeft, originalRight: right, accepted: originalLeft === right};
    });
    return {kind: 'radical', index, radicand, shift, originalRight, isolatedRight, poweredRight,
        domain: radicalDomain(index, radicand), rootsWithMultiplicity, transformed, checks, solutions: originalSolutions(checks)};
}

/** Match derived fields independently of the object key order used by a JSON transport. */
function agrees(value: unknown, expected: unknown): boolean {
    if (isDenseArray(expected)) return isDenseArray(value) && value.length === expected.length && expected.every((item, i) => agrees(value[i], item));
    if (isRecord(expected)) return isRecord(value) && Object.entries(expected).every(([key, item]) => agrees(value[key], item));
    return Object.is(value, expected);
}

function isEquation(value: unknown): value is RestrictedEquation {
    if (!isRecord(value) || !isDenseArray(value.rootsWithMultiplicity)) return false;
    const roots = value.rootsWithMultiplicity;
    if (roots.length < 1 || roots.length > 2 || !roots.every(isSafeInteger)) return false;
    let expected: RestrictedEquation;
    if (value.kind === 'rational') {
        if (!isPolynomial(value.leftNumerator) || value.leftNumerator.length > 3 || !isPolynomial(value.rightNumerator)
            || value.rightNumerator.length > 2 || !isSafeInteger(value.pole) || typeof value.sharedDenominator !== 'boolean'
            || evaluatePolynomialAt(value.leftNumerator, value.pole) === 0) return false;
        expected = rationalEquation(value.leftNumerator, value.rightNumerator, value.pole, value.sharedDenominator, roots);
    } else {
        if (value.kind !== 'radical' || (value.index !== 2 && value.index !== 3 && value.index !== 4)
            || !isPolynomial(value.radicand) || value.radicand.length !== 2 || !isSafeInteger(value.shift) || !isPolynomial(value.isolatedRight)
            || value.isolatedRight.length > (value.index === 2 ? 2 : 1)) return false;
        expected = radicalEquation(value.index, value.radicand, value.isolatedRight, value.shift, roots);
    }
    const factorization = combinePolynomials([expected.transformed.at(-1)!], splitPolynomial(roots).coefficients, 'product');
    return expected.transformed.length === roots.length + 1 && agrees(factorization, expected.transformed) && agrees(value, expected);
}

function validProblem(data: unknown): data is RestrictedDomainEquationProblem {
    if (!isRecord(data) || !isEquation(data.solve) || !isRecord(data.construction) || !isRecord(data.upstreamTrip)) return false;
    const {equation, extraneousInput} = data.construction;
    if (!isEquation(equation) || equation.kind !== data.solve.kind || equation.kind === 'radical' && equation.index !== 2
        || !equation.checks.some(c => c.input === extraneousInput && !c.accepted)) return false;
    const {currentKmh, distanceKm, hours, stillWaterKmh, equation: trip} = data.upstreamTrip;
    return isSafeInteger(currentKmh) && currentKmh > 0 && isSafeInteger(distanceKm) && distanceKm > 0
        && isSafeInteger(hours) && hours > 0 && isSafeInteger(stillWaterKmh) && stillWaterKmh > currentKmh
        && BigInt(distanceKm) === (BigInt(stillWaterKmh) - BigInt(currentKmh)) * BigInt(hours)
        && agrees(trip, rationalEquation([distanceKm], [hours], currentKmh, false, [stillWaterKmh]));
}

export function isRestrictedDomainEquation(data: unknown): data is RestrictedDomainEquationProblem {
    try {
        return validProblem(data);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
