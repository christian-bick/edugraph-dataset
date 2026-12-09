import type {GaussianCoefficient} from './complex-number-problems.ts';
import {complexArithmetic} from './problem-guards/complex-numbers.ts';

/** An exact coefficient c√d. Generated c is integral or a half-integer. */
export type PlaneSurd = Readonly<{coefficient: number; radicand: number}>;
export type ComplexPlanePoint = Readonly<{real: PlaneSurd; imaginary: PlaneSurd}>;
export interface PolarPlanePoint {
    radius: number;
    givenAngle: number;
    /** A zero radius may be specified on any ray. The origin has no argument. */
    argument: number | null;
    point: ComplexPlanePoint;
}
export type ComplexCoordinateProfile = 'rectangular' | 'polar' | 'projections';
export type ComplexPlaneCoordinateProblem = Readonly<{profile: ComplexCoordinateProfile; polar: PolarPlanePoint}>;
type Binary = Readonly<{operation: 'add' | 'subtract'; left: GaussianCoefficient; right: GaussianCoefficient; result: GaussianCoefficient}>;
type Conjugate = Readonly<{operation: 'conjugate'; left: GaussianCoefficient; result: GaussianCoefficient}>;
type ImageTransformation = Readonly<{rotation: number; scale: number}>;
type Product = Readonly<{operation: 'multiply'; left: PolarPlanePoint; right: PolarPlanePoint; result: PolarPlanePoint; image: ImageTransformation}>;
type Power = Readonly<{operation: 'power'; left: PolarPlanePoint; exponent: number; result: PolarPlanePoint; image: ImageTransformation}>;
export type ComplexPlaneOperationProblem = Binary | Conjugate | Product | Power;
export interface ComplexPlaneSegmentProblem {
    quantity: 'distance' | 'midpoint';
    start: GaussianCoefficient; end: GaussianCoefficient; difference: GaussianCoefficient;
    distanceSquared: number; distance: PlaneSurd;
    midpoint: Readonly<{real: number; imaginary: number}>;
}

export const realSurd = (coefficient: number, radicand = 1): PlaneSurd =>
    coefficient === 0 ? {coefficient: 0, radicand: 1} : {coefficient, radicand};
export const toExactPoint = ({real, imaginary}: GaussianCoefficient): ComplexPlanePoint =>
    ({real: realSurd(real), imaginary: realSurd(imaginary)});
const normalizedAngle = (angle: number): number => ((angle % 360) + 360) % 360;
// Twice cosine at the twelve successive multiples of 30 degrees.
const twiceCosine = [realSurd(2), realSurd(1,3), realSurd(1), realSurd(0), realSurd(-1), realSurd(-1,3),
    realSurd(-2), realSurd(-1,3), realSurd(-1), realSurd(0), realSurd(1), realSurd(1,3)];
export function polarPlanePoint(radius: number, givenAngle: number): PolarPlanePoint {
    if (!Number.isSafeInteger(radius) || radius < 0 || !Number.isSafeInteger(givenAngle) || givenAngle % 30 !== 0)
        throw new RangeError('Expected a nonnegative integral radius and an angle on a 30-degree ray.');
    const projection = (angle: number) => {
        const c = twiceCosine[normalizedAngle(angle) / 30]!;
        return realSurd(radius * c.coefficient / 2, c.radicand);
    };
    return {radius, givenAngle, argument: radius ? normalizedAngle(givenAngle) : null,
        point: {real: projection(givenAngle), imaginary: projection(90 - givenAngle)}};
}
export function complexPlaneBinary(operation: Binary['operation'], left: GaussianCoefficient, right: GaussianCoefficient): Binary {
    return {operation, left, right, result: complexArithmetic(operation, left, right).result};
}
export const complexPlaneConjugate = (left: GaussianCoefficient): Conjugate => ({
    operation: 'conjugate', left, result: {real: left.real, imaginary: -left.imaginary || 0}
});
export function complexPlaneProduct(left: PolarPlanePoint, right: PolarPlanePoint): Product {
    if (!left.radius || !right.radius) throw new RangeError('Both rotations require nonzero factors.');
    return {operation: 'multiply', left, right, result: polarPlanePoint(left.radius * right.radius, left.givenAngle + right.givenAngle),
        image: {rotation: right.givenAngle, scale: right.radius}};
}
export function complexPlanePower(left: PolarPlanePoint, exponent: number): Power {
    if (!left.radius || !Number.isSafeInteger(exponent) || exponent < 2) throw new RangeError('Expected a nonzero base and repeated multiplication.');
    return {operation: 'power', left, exponent, result: polarPlanePoint(left.radius ** exponent, left.givenAngle * exponent),
        image: {rotation: (exponent - 1) * left.givenAngle, scale: left.radius ** (exponent - 1)}};
}
export function complexPlaneSegment(quantity: ComplexPlaneSegmentProblem['quantity'], start: GaussianCoefficient, end: GaussianCoefficient): ComplexPlaneSegmentProblem {
    const difference = complexArithmetic('subtract', end, start).result;
    const distanceSquared = difference.real ** 2 + difference.imaginary ** 2;
    let coefficient = Math.floor(Math.sqrt(distanceSquared));
    while (coefficient > 1 && distanceSquared % (coefficient * coefficient) !== 0) coefficient--;
    return {quantity, start, end, difference, distanceSquared, distance: realSurd(coefficient, coefficient ? distanceSquared / (coefficient * coefficient) : 1),
        midpoint: {real: (start.real + end.real) / 2, imaginary: (start.imaginary + end.imaginary) / 2}};
}
