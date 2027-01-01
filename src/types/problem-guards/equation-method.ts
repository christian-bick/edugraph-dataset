import type {LinearEquationSide, EquationMethodConstraintsProblem} from '../equation-method-problems.ts';
import type {FunctionComparison} from '../function-intersection-problems.ts';
import type {FunctionIntersectionProblem} from '../problems.ts';
import {affineScalar} from './algebra-affine.ts';
import {isFunctionIntersectionProblem} from './function-intersection.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord} from './values.ts';

export const evaluateLinearSide = ({slope, intercept}: LinearEquationSide, x: number) => slope * x + intercept;

export function linearIntersectionSides(data: FunctionIntersectionProblem): readonly [LinearEquationSide, LinearEquationSide] {
    return [
        {slope: 2, intercept: data.verticalShift - 2 * data.horizontalShift},
        {slope: -1, intercept: data.horizontalShift + data.verticalShift + data.level}
    ];
}

export function exactIntersectionTrials(data: FunctionIntersectionProblem): {
    coarse: readonly FunctionComparison[];
    refinement: FunctionComparison;
} {
    const x = data.roots[0]!.point.x;
    const floor = Math.floor(x);
    return {
        coarse: data.table.filter(row => row.x >= floor - 1 && row.x <= floor + 1),
        refinement: data.roots[0]!.refinements[1]![1]
    };
}

/** Recognize the exact half-grid member of the shared function-intersection family. */
export function isExactLinearIntersection(data: unknown): data is FunctionIntersectionProblem {
    if (!isFunctionIntersectionProblem(data) || data.family !== 'linear' || data.roots.length !== 1
        || !Number.isInteger(data.horizontalShift) || !Number.isInteger(data.verticalShift)
        || data.domain.lower !== -data.extent || data.domain.upper !== data.extent
        || data.domain.lowerOpen || data.domain.excluded.length) return false;
    const [left, right] = linearIntersectionSides(data);
    const x = data.horizontalShift + data.level / 3;
    const root = data.roots[0]!;
    if (Math.abs(x % 1) !== 0.5 || Math.abs(root.point.y) >= data.extent || root.manner !== 'crossing'
        || root.point.x !== x || root.point.y !== evaluateLinearSide(left, x)
        || root.point.y !== evaluateLinearSide(right, x)) return false;
    const agrees = (row: FunctionComparison) => row.f === evaluateLinearSide(left, row.x) && row.g === evaluateLinearSide(right, row.x);
    const {coarse, refinement} = exactIntersectionTrials(data);
    const floor = Math.floor(x);
    if (coarse.length !== 3 || !coarse.every((row, i) => row.x === floor - 1 + i && agrees(row))
        || refinement.x !== x || !agrees(refinement) || !root.refinements.every(bracket => bracket.every(agrees))) return false;
    return ([['f', left], ['g', right]] as const).every(([name, side]) => {
        const segment = data.curves[name][0]!;
        return data.curves[name].length === 1 && segment[0]!.x === -data.extent && segment.at(-1)!.x === data.extent
            && segment.every(point => point.y === evaluateLinearSide(side, point.x));
    });
}

const isSmallInteger = (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && Math.abs(value) <= 24;

const isSide = (value: unknown): value is LinearEquationSide =>
    isRecord(value) && isSmallInteger(value.slope) && value.slope !== 0 && isSmallInteger(value.intercept);

export function isEquationMethodConstraintsProblem(value: unknown): value is EquationMethodConstraintsProblem {
    if (!isRecord(value) || value.kind !== 'equation-method-constraints' || value.graphStep !== 0.5
        || !isDenseArray(value.sides) || value.sides.length !== 2 || !value.sides.every(isSide)
        || !isDenseArray(value.trials) || value.trials.length !== 3 || !value.trials.every(isSmallInteger)
        || !isCanonicalSignedRational(value.exactRoot)) return false;
    const [left, right] = value.sides;
    if (left!.slope === right!.slope) return false;
    const root = affineScalar(BigInt(right!.intercept - left!.intercept), BigInt(left!.slope - right!.slope));
    const [first, second, third] = value.trials;
    const x = root.numerator / root.denominator;
    return root.numerator === value.exactRoot.numerator && root.denominator === value.exactRoot.denominator
        && first! + 1 === second && second! + 1 === third && first! < x && x < third!
        && (second === x || 2 % root.denominator !== 0);
}
