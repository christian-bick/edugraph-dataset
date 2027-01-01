import type {PolynomialSide} from '../equation-method-problems.ts';
import type {FunctionComparison, FunctionIntersectionProblem} from '../function-intersection-problems.ts';
import {isFunctionIntersectionProblem} from './function-intersection.ts';

export type ExactQuadraticIntersectionProblem = FunctionIntersectionProblem & Readonly<{quadraticLinearSlope: number}>;

export const evaluatePolynomialSide = ({square, slope, intercept}: PolynomialSide, x: number) =>
    square * x ** 2 + slope * x + intercept;

/** Both expressions share the same added linear term. Their difference is the displaced square minus level. */
export function quadraticIntersectionSides(data: ExactQuadraticIntersectionProblem): readonly [PolynomialSide, PolynomialSide] {
    const {horizontalShift: h, verticalShift: v, level, quadraticLinearSlope: m} = data;
    return [
        {square: 1, slope: m - 2 * h, intercept: h ** 2 + v},
        {square: 0, slope: m, intercept: v + level}
    ];
}

export function exactQuadraticTrials(data: ExactQuadraticIntersectionProblem): readonly {
    coarse: readonly FunctionComparison[];
    refinement: FunctionComparison;
}[] {
    return data.roots.map(root => {
        const floor = Math.floor(root.point.x);
        return {
            coarse: data.table.filter(row => row.x >= floor - 1 && row.x <= floor + 1),
            refinement: root.refinements[1]![1]
        };
    });
}

const agrees = (row: FunctionComparison, [left, right]: readonly [PolynomialSide, PolynomialSide]) =>
    row.f === evaluatePolynomialSide(left, row.x) && row.g === evaluatePolynomialSide(right, row.x);

/** Validate every root, its whole/half trials, and the two same-window graph traces. */
export function isExactQuadraticIntersection(data: unknown): data is ExactQuadraticIntersectionProblem {
    if (!isFunctionIntersectionProblem(data) || (data.family !== 'quadratic' && data.family !== 'touching-quadratic')
        || !Number.isSafeInteger(data.quadraticLinearSlope) || Math.abs(data.quadraticLinearSlope!) > 3
        || !Number.isSafeInteger(data.verticalShift) || Math.abs(data.horizontalShift % 1) !== 0.5
        || data.domain.lower !== -data.extent || data.domain.upper !== data.extent
        || data.domain.lowerOpen || data.domain.excluded.length) return false;
    const exact = data as ExactQuadraticIntersectionProblem;
    const radius = Math.sqrt(data.level);
    if (!Number.isSafeInteger(radius) || (radius === 0) !== (data.family === 'touching-quadratic')) return false;
    const xs = radius ? [data.horizontalShift - radius, data.horizontalShift + radius] : [data.horizontalShift];
    const sides = quadraticIntersectionSides(exact);
    if (xs.length !== data.roots.length
        || !data.roots.every((root, index) => root.manner === (radius ? 'crossing' : 'touching')
            && root.point.x === xs[index] && Math.abs(root.point.y) < data.extent
            && root.point.y === evaluatePolynomialSide(sides[0], root.point.x)
            && root.point.y === evaluatePolynomialSide(sides[1], root.point.x)
            && root.refinements.every(bracket => bracket.every(row => agrees(row, sides))))) return false;
    if (!exactQuadraticTrials(exact).every(({coarse, refinement}, index) => {
        const x = xs[index]!;
        return coarse.length === 3 && coarse.every((row, i) => row.x === Math.floor(x) - 1 + i && agrees(row, sides))
            && refinement.x === x && agrees(refinement, sides);
    })) return false;
    return (['f', 'g'] as const).every((side, index) => {
        const segment = data.curves[side][0]!;
        return data.curves[side].length === 1 && segment.length >= 2 && segment[0]!.x === -data.extent
            && segment.at(-1)!.x === data.extent && segment.every(point => point.y === evaluatePolynomialSide(sides[index]!, point.x));
    });
}
