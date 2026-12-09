import {complexPlaneBinary, complexPlaneConjugate, complexPlanePower, complexPlaneProduct, complexPlaneSegment,
    polarPlanePoint, type ComplexPlaneCoordinateProblem, type ComplexPlaneOperationProblem, type ComplexPlanePoint,
    type ComplexPlaneSegmentProblem, type PlaneSurd, type PolarPlanePoint} from '../complex-plane-problems.ts';
import type {GaussianCoefficient} from '../complex-number-problems.ts';
import {isRecord, isSafeInteger} from './values.ts';

const sameSurd = (a: unknown, b: PlaneSurd) => isRecord(a) && a.coefficient === b.coefficient && a.radicand === b.radicand;
const samePoint = (a: unknown, b: ComplexPlanePoint) => isRecord(a) && sameSurd(a.real, b.real) && sameSurd(a.imaginary, b.imaginary);
const sameComponents = (a: unknown, b: GaussianCoefficient) => isRecord(a) && a.real === b.real && a.imaginary === b.imaginary;
const integralPoint = (a: unknown, limit: number): a is GaussianCoefficient => isRecord(a) && isSafeInteger(a.real) && Math.abs(a.real) <= limit
    && isSafeInteger(a.imaginary) && Math.abs(a.imaginary) <= limit;
const samePolar = (a: unknown, p: PolarPlanePoint) => isRecord(a) && a.radius === p.radius && a.givenAngle === p.givenAngle
    && a.argument === p.argument && samePoint(a.point, p.point);
const validPolar = (a: unknown, limit: number): a is PolarPlanePoint => isRecord(a) && isSafeInteger(a.radius) && a.radius >= 0 && a.radius <= limit
    && isSafeInteger(a.givenAngle) && Math.abs(a.givenAngle) <= 1080 && a.givenAngle % 30 === 0 && samePolar(a, polarPlanePoint(a.radius, a.givenAngle));
export function isComplexPlaneCoordinate(p: unknown): p is ComplexPlaneCoordinateProblem {
    return isRecord(p) && (p.profile === 'rectangular' || p.profile === 'polar' || p.profile === 'projections') && validPolar(p.polar, 7);
}
export function isComplexPlaneOperation(p: unknown): p is ComplexPlaneOperationProblem {
    if (!isRecord(p)) return false;
    if (p.operation === 'multiply' || p.operation === 'power') {
        if (!validPolar(p.left, 9) || !p.left.radius || !isRecord(p.image)) return false;
        if (p.operation === 'multiply' && (!validPolar(p.right, 9) || !p.right.radius)) return false;
        if (p.operation === 'power' && (!isSafeInteger(p.exponent) || p.exponent < 2 || p.exponent > 3)) return false;
        const e = p.operation === 'multiply' ? complexPlaneProduct(p.left, p.right as PolarPlanePoint)
            : complexPlanePower(p.left, p.exponent as number);
        return e.result.radius <= 9 && samePolar(p.result, e.result) && p.image.rotation === e.image.rotation && p.image.scale === e.image.scale;
    }
    if (!integralPoint(p.left, 9) || !integralPoint(p.result, 9)) return false;
    if (p.operation === 'conjugate') return sameComponents(p.result, complexPlaneConjugate(p.left).result);
    return (p.operation === 'add' || p.operation === 'subtract') && integralPoint(p.right, 9)
        && sameComponents(p.result, complexPlaneBinary(p.operation, p.left, p.right).result);
}
export function isComplexPlaneSegment(p: unknown): p is ComplexPlaneSegmentProblem {
    if (!isRecord(p) || (p.quantity !== 'distance' && p.quantity !== 'midpoint') || !integralPoint(p.start, 6) || !integralPoint(p.end, 6)) return false;
    const e = complexPlaneSegment(p.quantity, p.start, p.end);
    return sameComponents(p.difference, e.difference) && p.distanceSquared === e.distanceSquared && sameSurd(p.distance, e.distance)
        && sameComponents(p.midpoint, e.midpoint);
}
