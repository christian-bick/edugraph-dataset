import type {PolynomialCoefficients} from './polynomial-operation-problems.ts';
import type {AlgebraicScalar} from './problems.ts';
import {addAffineScalars, affineScalar, multiplyAffineScalars, subtractAffineScalars} from './problem-guards/algebra-affine.ts';
import {sameStatementEvidence} from './problem-guards/algebra-statement.ts';
import {isPolynomial} from './problem-guards/polynomial-operation.ts';
import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';

type PrimitiveCoefficients = readonly AlgebraicScalar[];
type PrimitiveEndpoints = readonly [number, number];
type PolynomialPrimitiveEvidence = Readonly<{
    kind: 'elementary-primitives';
    integrand: PolynomialCoefficients;
    primitive: PrimitiveCoefficients;
}>;
export type ElementaryPrimitiveProblem = Readonly<
    | (PolynomialPrimitiveEvidence & {task: 'family'; interval: PrimitiveEndpoints})
    | (PolynomialPrimitiveEvidence & {task: 'definite'; endpoints: PrimitiveEndpoints;
        values: readonly [AlgebraicScalar, AlgebraicScalar]; integral: AlgebraicScalar})
    | {kind: 'elementary-primitives'; task: 'reciprocal'; endpoints: PrimitiveEndpoints; ratio: AlgebraicScalar}
>;

const integer = (value: number): AlgebraicScalar => ({numerator: value, denominator: 1});
const zero = integer(0);

function polynomialPrimitive(integrand: PolynomialCoefficients): PrimitiveCoefficients {
    return [zero, ...integrand.map((coefficient, degree) => affineScalar(BigInt(coefficient), BigInt(degree + 1)))];
}

export function evaluatePrimitive(values: PrimitiveCoefficients, at: number): AlgebraicScalar {
    const input = integer(at);
    return values.reduceRight((sum, coefficient) => addAffineScalars(multiplyAffineScalars(sum, input), coefficient), zero);
}

export function polynomialPrimitiveProblem(task: 'family' | 'definite', integrand: PolynomialCoefficients,
    endpoints: PrimitiveEndpoints): ElementaryPrimitiveProblem {
    const primitive = polynomialPrimitive(integrand);
    const kind = 'elementary-primitives';
    if (task === 'family') return {kind, task, integrand, primitive, interval: endpoints};
    const lower = evaluatePrimitive(primitive, endpoints[0]);
    const upper = evaluatePrimitive(primitive, endpoints[1]);
    return {kind, task, integrand, primitive, endpoints, values: [lower, upper], integral: subtractAffineScalars(upper, lower)};
}

export function reciprocalPrimitiveProblem(endpoints: PrimitiveEndpoints): ElementaryPrimitiveProblem {
    return {kind: 'elementary-primitives', task: 'reciprocal', endpoints, ratio: affineScalar(BigInt(endpoints[1]), BigInt(endpoints[0]))};
}

function isEndpoints(input: unknown): input is PrimitiveEndpoints {
    return isDenseArray(input) && input.length === 2
        && input.every(endpoint => isSafeInteger(endpoint) && Math.abs(endpoint) <= 6) && input[0] !== input[1];
}

export function isElementaryPrimitiveProblem(input: unknown): input is ElementaryPrimitiveProblem {
    if (!isRecord(input) || input.kind !== 'elementary-primitives') return false;
    const {task, endpoints, interval, integrand} = input;
    if (task === 'reciprocal') {
        return isEndpoints(endpoints) && endpoints.every(endpoint => endpoint > 0) && sameStatementEvidence(reciprocalPrimitiveProblem(endpoints), input);
    }
    if (!isPolynomial(integrand) || integrand.length > 4 || integrand.some(coefficient => Math.abs(coefficient) > 10)) return false;
    if (task === 'family') {
        return isEndpoints(interval) && interval[0] < interval[1] && sameStatementEvidence(polynomialPrimitiveProblem(task, integrand, interval), input);
    }
    return task === 'definite' && isEndpoints(endpoints) && sameStatementEvidence(polynomialPrimitiveProblem(task, integrand, endpoints), input);
}
