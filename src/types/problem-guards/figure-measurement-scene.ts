import type {FigureMeasurementSceneProblem, FigureTriangleSide, FigureTrigonometricRatio, MeasurableRightTriangle} from '../figure-measurement-scene.ts';
import type {ExactTriangleSide} from '../right-triangle-ratio-problems.ts';
import {isRecord, isSafeInteger} from './values.ts';

export const ratioSides = {
    sine: ['opposite', 'hypotenuse'], cosine: ['adjacent', 'hypotenuse'], tangent: ['opposite', 'adjacent']
} as const;

const isRatio = (value: unknown): value is FigureTrigonometricRatio =>
    value === 'sine' || value === 'cosine' || value === 'tangent';

export const exactSideValue = ({coefficient, radicand}: ExactTriangleSide): number => coefficient * Math.sqrt(radicand);

const ratioFunction = {sine: Math.sin, cosine: Math.cos, tangent: Math.tan} as const;
const inverseRatioFunction = {sine: Math.asin, cosine: Math.acos, tangent: Math.atan} as const;

export function angleFromSideRatio(triangle: MeasurableRightTriangle, ratio: FigureTrigonometricRatio): number {
    const [numerator, denominator] = ratioSides[ratio];
    return inverseRatioFunction[ratio](exactSideValue(triangle.sides[numerator]) / exactSideValue(triangle.sides[denominator])) * 180 / Math.PI;
}

export function geometricReading(triangle: MeasurableRightTriangle, side?: FigureTriangleSide): number {
    const adjacent = exactSideValue(triangle.sides.adjacent);
    const opposite = exactSideValue(triangle.sides.opposite);
    if (side === 'adjacent') return adjacent;
    if (side === 'opposite') return opposite;
    if (side === 'hypotenuse') return Math.hypot(adjacent, opposite);
    return Math.atan2(opposite, adjacent) * 180 / Math.PI;
}

const isSide = (value: unknown): value is ExactTriangleSide => isRecord(value) && isSafeInteger(value.coefficient)
    && value.coefficient > 0 && value.coefficient <= 512 && (value.radicand === 1 || value.radicand === 2 || value.radicand === 3);
const isSideName = (value: unknown): value is FigureTriangleSide =>
    value === 'adjacent' || value === 'opposite' || value === 'hypotenuse';
const close = (actual: unknown, expected: number): boolean =>
    typeof actual === 'number' && Math.abs(actual - expected) < 1e-10;
const squared = (side: ExactTriangleSide): number => side.coefficient ** 2 * side.radicand;

function isTriangle(value: unknown): value is MeasurableRightTriangle {
    if (!isRecord(value) || !isRecord(value.sides)) return false;
    const {adjacent, opposite, hypotenuse} = value.sides;
    return isSide(adjacent) && isSide(opposite) && isSide(hypotenuse)
        && squared(adjacent) + squared(opposite) === squared(hypotenuse)
        && close(value.angleDegrees, Math.atan2(exactSideValue(opposite), exactSideValue(adjacent)) * 180 / Math.PI);
}

export function isFigureMeasurementSceneProblem(value: unknown): value is FigureMeasurementSceneProblem {
    if (!isRecord(value) || value.kind !== 'figure-measurement-scene' || value.lengthUnit !== 'cm'
        || !isTriangle(value.triangle) || !isRecord(value.goal)) return false;
    const {triangle, goal, method} = value;
    let measured = triangle;
    if (method === 'similarity') {
        const {image, scale} = value;
        if (!isTriangle(image) || !isSafeInteger(scale) || scale < 2 || scale > 4) return false;
        if (!(['adjacent', 'opposite', 'hypotenuse'] as const).every(side =>
            image.sides[side].radicand === triangle.sides[side].radicand
            && image.sides[side].coefficient === triangle.sides[side].coefficient * scale)) return false;
        measured = image;
        if (goal.kind === 'length' && goal.side === 'adjacent') return false;
    } else if (method === 'pythagorean') {
        if (goal.kind !== 'length') return false;
    } else if (method === 'trigonometry' && isRatio(value.ratio)) {
        const [numerator, denominator] = ratioSides[value.ratio];
        if (goal.kind === 'length' && (goal.side !== numerator || ![30, 45, 60].includes(triangle.angleDegrees)
            || !close(exactSideValue(triangle.sides[numerator]),
                exactSideValue(triangle.sides[denominator]) * ratioFunction[value.ratio](triangle.angleDegrees * Math.PI / 180)))) return false;
        if (goal.kind === 'angle' && !close(goal.degrees, angleFromSideRatio(triangle, value.ratio))) return false;
    } else return false;

    if (goal.kind === 'angle') return close(goal.degrees, measured.angleDegrees) && close(goal.toolValue, geometricReading(measured));
    if (goal.kind !== 'length' || !isSideName(goal.side) || !isSide(goal.exact)) return false;
    const side = measured.sides[goal.side];
    return goal.exact.coefficient === side.coefficient && goal.exact.radicand === side.radicand
        && close(goal.toolValue, geometricReading(measured, goal.side));
}
