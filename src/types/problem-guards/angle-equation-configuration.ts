import type {AlgebraicScalar, AngleEquationConfigurationProblem, AngleEquationMarkedAngle,
    ExactEquation, ExactSymbolicExpressionNode} from '../problems.ts';
import {addAffineScalars, divideAffineScalars, equalAffineScalars, multiplyAffineScalars, normalizeAffineExpression,
    subtractAffineScalars} from './algebra-affine.ts';
import {algebraicScalarNotation, substituteAlgebraicBindings} from './algebra-expression.ts';
import {statementDeclaration} from './algebra-statement.ts';
import {isAlgebraicExpressionSyntax, sameAlgebraicSyntax} from './algebra-syntax.ts';
import {isExactNumericCalculation} from './exact-numeric-calculation.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const variable = {symbolId: 'x', symbol: 'x'} as const;
const domain = statementDeclaration(variable);
const scalar = (numerator: number): AlgebraicScalar => ({numerator, denominator: 1});
const zero = scalar(0), one = scalar(1);
const equal = equalAffineScalars;
const alphabet = ['A', 'B', 'C', 'D'];

type Linear = Readonly<{coefficient: AlgebraicScalar; constant: AlgebraicScalar}>;
type Sides = readonly [Linear, Linear];

function linear(node: ExactSymbolicExpressionNode): Linear {
    const form = normalizeAffineExpression({domainId: domain.domainId, expressionId: 'angle-expression', root: node}, domain).rootNormalForm;
    return {coefficient: form.coefficients[0]?.coefficient ?? zero, constant: form.constant};
}

function isEquation(value: unknown): value is ExactEquation {
    return isRecord(value) && value.operator === 'equal'
        && isAlgebraicExpressionSyntax(value.left, domain.symbols) && isAlgebraicExpressionSyntax(value.right, domain.symbols);
}

function isAngle(value: unknown): value is AngleEquationMarkedAngle {
    return isRecord(value) && typeof value.fromRay === 'string' && alphabet.includes(value.fromRay)
        && typeof value.toRay === 'string' && alphabet.includes(value.toRay)
        && isSafeInteger(value.degrees) && value.degrees > 0 && value.degrees < 180
        && isAlgebraicExpressionSyntax(value.expression, domain.symbols);
}

function geometry(value: Record<string, unknown>, first: AngleEquationMarkedAngle, second: AngleEquationMarkedAngle): boolean {
    const {profile, rays, wholeDegrees} = value;
    if (!isRecord(rays) || rays.A !== 0 || rays.B !== first.degrees || first.fromRay !== 'A' || first.toRay !== 'B') return false;
    if (profile === 'vertical') return rays.C === 180 && rays.D === 180 + second.degrees
        && second.fromRay === 'C' && second.toRay === 'D' && first.degrees === second.degrees && wholeDegrees === undefined;
    if (second.fromRay !== 'B' || second.toRay !== 'C' || rays.D !== undefined
        || wholeDegrees !== first.degrees + second.degrees || rays.C !== wholeDegrees) return false;
    if (profile === 'supplementary') return wholeDegrees === 180;
    if (profile === 'complementary') return wholeDegrees === 90;
    return profile === 'adjacent' && wholeDegrees < 180 && wholeDegrees !== 90;
}

function model(equation: ExactEquation, first: AngleEquationMarkedAngle, second: AngleEquationMarkedAngle, whole: unknown): boolean {
    const {left, right} = equation;
    if (whole === undefined) return sameAlgebraicSyntax(left, first.expression) && sameAlgebraicSyntax(right, second.expression);
    return left.kind === 'binary' && left.operation === 'addition' && left.left.kind === 'group' && left.right.kind === 'group'
        && sameAlgebraicSyntax(left.left.expression, first.expression) && sameAlgebraicSyntax(left.right.expression, second.expression)
        && right.kind === 'number' && right.value.numerator === whole && right.value.denominator === 1;
}

const sides = (equation: ExactEquation): Sides => [linear(equation.left), linear(equation.right)];
const sameLinear = (first: Linear, second: Linear): boolean =>
    equal(first.coefficient, second.coefficient) && equal(first.constant, second.constant);
const sameSides = (first: Sides, second: Sides): boolean => sameLinear(first[0], second[0]) && sameLinear(first[1], second[1]);

function proof(initial: ExactEquation, steps: unknown, solution: AlgebraicScalar, vertical: boolean): boolean {
    if (!isDenseArray(steps) || steps.length !== 3) return false;
    const [collect, subtract, divide] = steps;
    if (!isRecord(collect) || !isRecord(subtract) || !isRecord(divide)
        || !isEquation(collect.equation) || !isEquation(subtract.equation) || !isEquation(divide.equation)) return false;
    const [left, right] = sides(initial);
    const collected = sides(collect.equation);
    if (vertical) {
        if (collect.kind !== 'subtract-variable' || !isCanonicalSignedRational(collect.amount) || collect.amount.numerator === 0
            || !equal(collect.amount, right.coefficient) || !sameSides(collected, [
                {...left, coefficient: subtractAffineScalars(left.coefficient, collect.amount)}, {...right, coefficient: zero}
            ])) return false;
    } else if (collect.kind !== 'collect' || sameAlgebraicSyntax(initial.left, collect.equation.left)
        || !sameSides(collected, [left, right])) return false;

    if (subtract.kind !== 'subtract-constant' || !isCanonicalSignedRational(subtract.amount) || subtract.amount.numerator === 0
        || !equal(subtract.amount, collected[0].constant)) return false;
    const isolated = sides(subtract.equation);
    if (!sameSides(isolated, [{...collected[0], constant: zero},
        {...collected[1], constant: subtractAffineScalars(collected[1].constant, subtract.amount)}])) return false;
    return divide.kind === 'divide' && isCanonicalSignedRational(divide.amount) && divide.amount.numerator !== 0
        && equal(divide.amount, isolated[0].coefficient) && isolated[1].coefficient.numerator === 0
        && equal(divideAffineScalars(isolated[1].constant, divide.amount), solution)
        && divide.equation.left.kind === 'variable' && divide.equation.right.kind === 'number'
        && sameSides(sides(divide.equation), [{coefficient: one, constant: zero}, {coefficient: zero, constant: solution}]);
}

/** Match the marked rays, the given expressions, the equation operations, and the final substitution. */
export function isAngleEquationConfigurationProblem(value: unknown): value is AngleEquationConfigurationProblem {
    if (!isRecord(value) || value.kind !== 'angle-equation-configurations' || !isRecord(value.variable)
        || value.variable.symbolId !== variable.symbolId || value.variable.symbol !== variable.symbol
        || !isDenseArray(value.angles) || value.angles.length !== 2
        || (value.target !== 0 && value.target !== 1) || !isCanonicalSignedRational(value.solution)
        || !isEquation(value.equation) || !isExactNumericCalculation(value.substitution)) return false;
    const [first, second] = value.angles;
    const solution = value.solution;
    if (!isAngle(first) || !isAngle(second) || !geometry(value, first, second)
        || !model(value.equation, first, second, value.wholeDegrees)) return false;
    try {
        const angles = [first, second] as const;
        if (!angles.every(angle => {
            const {coefficient, constant} = linear(angle.expression);
            return coefficient.numerator !== 0 && equal(addAffineScalars(multiplyAffineScalars(coefficient, solution), constant), scalar(angle.degrees));
        }) || !proof(value.equation, value.steps, solution, value.profile === 'vertical')) return false;
        const target = angles[value.target];
        const expected = substituteAlgebraicBindings(target.expression, new Map([[variable.symbolId,
            {...variable, value: solution, notation: algebraicScalarNotation(solution)}]]));
        return sameAlgebraicSyntax(value.substitution.expression, expected)
            && equal(value.substitution.finalValue, scalar(target.degrees));
    } catch {
        return false;
    }
}
