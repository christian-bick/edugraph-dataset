import {affineCalculusIntegral, affineCalculusValue, calculusFraction, isCalculusAffineRule, isExactCalculusValue,
    type CalculusAffineRule, type CalculusInterval} from './calculus-affine.ts';
import {addAffineScalars, multiplyAffineScalars} from './problem-guards/algebra-affine.ts';
import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';
import type {AlgebraicScalar} from './problems.ts';

export type QuadraticDifferenceQuotient = Readonly<{
    kind: 'calculus-refinements';
    task: 'derivative';
    /** Coefficients in constant, linear, quadratic order. */
    coefficients: readonly [number, number, number];
    at: number;
    valueAt: number;
    /** f(at + h) − f(at) = linear h + quadratic h². */
    difference: Readonly<{linear: number; quadratic: number}>;
    derivative: number;
}>;

export type RightRectanglePartition = Readonly<{
    count: number;
    width: AlgebraicScalar;
    heights: readonly AlgebraicScalar[];
    sum: AlgebraicScalar;
}>;

export type RectangleSumRefinement = Readonly<{
    kind: 'calculus-refinements';
    task: 'integral';
    rule: CalculusAffineRule;
    interval: CalculusInterval;
    partitions: readonly RightRectanglePartition[];
    /** For arbitrary n, the right-endpoint sum is limit + correction / n. */
    limit: AlgebraicScalar;
    correction: AlgebraicScalar;
}>;
export type CalculusRefinementsProblem = QuadraticDifferenceQuotient | RectangleSumRefinement;
export const rectanglePartitionCounts = [4, 8, 16] as const;

export function quadraticDifferenceQuotient(coefficients: readonly [number, number, number], at: number): QuadraticDifferenceQuotient {
    const [constant, linear, quadratic] = coefficients;
    const derivative = 2 * quadratic * at + linear;
    return {kind: 'calculus-refinements', task: 'derivative', coefficients, at,
        valueAt: (quadratic * at + linear) * at + constant, difference: {linear: derivative, quadratic}, derivative};
}

export function rightRectanglePartition(rule: CalculusAffineRule, [start, end]: CalculusInterval, count: number): RightRectanglePartition {
    const width = calculusFraction(end - start, count);
    const heights = Array.from({length: count}, (_, index) =>
        affineCalculusValue(rule, calculusFraction(start * count + (index + 1) * (end - start), count)));
    const total = heights.reduce(addAffineScalars, calculusFraction(0));
    return {count, width, heights, sum: multiplyAffineScalars(width, total)};
}

export function rectangleSumRefinement(rule: CalculusAffineRule, interval: CalculusInterval): RectangleSumRefinement {
    const [start, end] = interval;
    return {kind: 'calculus-refinements', task: 'integral', rule, interval,
        partitions: rectanglePartitionCounts.map(count => rightRectanglePartition(rule, interval, count)),
        limit: affineCalculusIntegral(rule, calculusFraction(start), calculusFraction(end)),
        correction: calculusFraction(rule.slope * (end - start) ** 2, 2)};
}

export function isCalculusRefinementsProblem(data: unknown): data is CalculusRefinementsProblem {
    if (!isRecord(data) || data.kind !== 'calculus-refinements') return false;
    if (data.task === 'derivative') {
        const {at, coefficients, difference} = data;
        if (!isSafeInteger(at) || Math.abs(at) > 5 || !isDenseArray(coefficients) || coefficients.length !== 3
            || !coefficients.every((coefficient): coefficient is number => isSafeInteger(coefficient) && Math.abs(coefficient) <= 30)
            || coefficients[2] === 0 || !isRecord(difference)) return false;
        const expected = quadraticDifferenceQuotient([coefficients[0]!, coefficients[1]!, coefficients[2]!], at);
        return data.valueAt === expected.valueAt && data.derivative === expected.derivative
            && difference.linear === expected.difference.linear && difference.quadratic === expected.difference.quadratic;
    }
    const {rule, interval, partitions} = data;
    if (data.task !== 'integral' || !isCalculusAffineRule(rule) || !isDenseArray(interval) || interval.length !== 2
        || !interval.every((x): x is number => isSafeInteger(x) && Math.abs(x) <= 12)
        || interval[1]! <= interval[0]! || !isDenseArray(partitions) || partitions.length !== rectanglePartitionCounts.length) return false;
    const [start, end] = [interval[0]!, interval[1]!];
    if ((rule.slope * start + rule.intercept) * (rule.slope * end + rule.intercept) >= 0) return false;
    const expected = rectangleSumRefinement(rule, [start, end]);
    return isExactCalculusValue(data.limit, expected.limit) && isExactCalculusValue(data.correction, expected.correction)
        && expected.partitions.every(({count, width, heights, sum}, index) => {
            const partition = partitions[index];
            return isRecord(partition) && partition.count === count && isExactCalculusValue(partition.width, width)
                && isExactCalculusValue(partition.sum, sum) && isDenseArray(partition.heights)
                && partition.heights.length === count
                && heights.every((height, heightIndex) => isExactCalculusValue((partition.heights as unknown[])[heightIndex], height));
        });
}
