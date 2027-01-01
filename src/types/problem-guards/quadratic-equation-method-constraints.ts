import type {PolynomialSide, QuadraticEquationMethodConstraintsProblem} from '../equation-method-problems.ts';
import {evaluatePolynomialSide} from './quadratic-function-intersections.ts';
import {isDenseArray, isRecord} from './values.ts';

const smallInteger = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && Math.abs(v) <= 32;
const side = (v: unknown): v is PolynomialSide => isRecord(v) && smallInteger(v.square) && smallInteger(v.slope) && smallInteger(v.intercept);

export function isQuadraticEquationMethodConstraintsProblem(value: unknown): value is QuadraticEquationMethodConstraintsProblem {
    if (!isRecord(value) || value.kind !== 'quadratic-equation-method-constraints' || value.graphStep !== 0.5
        || !smallInteger(value.center) || !smallInteger(value.level) || value.level <= 0
        || !isDenseArray(value.sides) || value.sides.length !== 2 || !value.sides.every(side)
        || !isDenseArray(value.trialRows) || !isRecord(value.roots)) return false;
    const {center, level} = value;
    const left = value.sides[0]!, right = value.sides[1]!;
    if (left.square !== 1 || right.square !== 0 || left.slope - right.slope !== -2 * center
        || left.intercept - right.intercept !== center ** 2 - level) return false;
    const radius = Math.sqrt(level);
    const xs = [center - radius, center + radius];
    const integral = Number.isSafeInteger(radius);
    const inputs = integral ? [xs[0], center, xs[1]] : [center - 3, center - 1, center + 1, center + 3];
    if (value.trialRows.length !== inputs.length || !value.trialRows.every((row, i) => isRecord(row)
        && row.x === inputs[i] && row.f === evaluatePolynomialSide(left, inputs[i]!) && row.g === evaluatePolynomialSide(right, inputs[i]!))) return false;
    if (integral) {
        const {inputs: claimed} = value.roots;
        return value.roots.kind === 'integer-pair' && isDenseArray(claimed) && claimed.length === 2
            && claimed.every((x, i) => x === xs[i]);
    }
    const {graphIntervals} = value.roots;
    return value.roots.kind === 'irrational-pair' && [2, 3, 5, 6, 7].includes(level)
        && isDenseArray(graphIntervals) && graphIntervals.length === 2
        && graphIntervals.every((interval, i) => {
            const x = xs[i]!, lower = Math.floor(2 * x) / 2;
            return isDenseArray(interval) && interval.length === 2 && interval[0] === lower && interval[1] === lower + 0.5;
        });
}
