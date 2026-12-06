import type {ExactNumericLiteral, ExactNumericalExpressionNode, ExactNumericValue, RationalProblemCalculationProblem} from '../problems.ts';
import {isCoordinateNotation} from './coordinate.ts';
import {isExactNumericCalculation} from './exact-numeric-calculation.ts';
import {isSignedRationalAxis, isSignedRationalLocation} from './signed-rational-axis.ts';
import {compareSignedRationals, isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord, isTrimmedNonemptyString} from './values.ts';

const sameValue = (first: ExactNumericValue, second: ExactNumericValue): boolean =>
    compareSignedRationals(first, second) === 0;

const isLiteral = (value: unknown): value is ExactNumericLiteral => isRecord(value) && value.kind === 'number'
    && isTrimmedNonemptyString(value.id) && isCanonicalSignedRational(value.value) && isCoordinateNotation(value.value, value.notation);

function isOperand(node: ExactNumericalExpressionNode, literal: ExactNumericLiteral): boolean {
    return node.kind === 'number' && node.id === literal.id && sameValue(node.value, literal.value);
}

function isSum(first: ExactNumericValue, second: ExactNumericValue, total: ExactNumericValue): boolean {
    const firstDenominator = BigInt(first.denominator);
    const secondDenominator = BigInt(second.denominator);
    return (BigInt(first.numerator) * secondDenominator + BigInt(second.numerator) * firstDenominator) * BigInt(total.denominator)
        === BigInt(total.numerator) * firstDenominator * secondDenominator;
}

function isMetricReference(value: unknown): boolean {
    return isRecord(value) && ((value.kind === 'temperature' && value.reference === 'celsius-zero' && value.unit === 'degrees-celsius')
        || (value.kind === 'elevation' && value.reference === 'sea-level' && value.unit === 'meters'));
}

function isEquivalentForm(conversion: unknown, factor: ExactNumericLiteral): boolean {
    if (!isRecord(conversion) || !isLiteral(conversion.original)) return false;
    const original = conversion.original.value;
    if (conversion.kind === 'decimal') return factor.notation.kind === 'decimal' && sameValue(original, factor.value);
    return conversion.kind === 'percentage' && BigInt(original.numerator) * BigInt(factor.value.denominator)
        === 100n * BigInt(factor.value.numerator) * BigInt(original.denominator);
}

function isReciprocal(value: unknown, divisor: ExactNumericLiteral): boolean {
    return isLiteral(value) && BigInt(value.value.numerator) * BigInt(divisor.value.numerator)
        === BigInt(value.value.denominator) * BigInt(divisor.value.denominator);
}

/** Validate exact math and the witnesses each view projects. */
export function isRationalProblemCalculationProblem(value: unknown): value is RationalProblemCalculationProblem {
    if (!isRecord(value) || value.kind !== 'rational-problem-calculations' || !isExactNumericCalculation(value.calculation)) return false;
    const {expression, finalValue} = value.calculation;
    if (expression.kind !== 'binary') return false;
    if (value.profile === 'binary') {
        const {operands, layout} = value;
        return isMetricReference(value.context) && Array.isArray(operands) && operands.length === 2
            && isLiteral(operands[0]) && isLiteral(operands[1]) && expression.operation === value.operation
            && isOperand(expression.left, operands[0]) && isOperand(expression.right, operands[1])
            && (value.operation !== 'division' || isReciprocal(value.reciprocal, operands[1]))
            && (layout === 'infix' || (layout === 'stacked-fraction' && expression.operation === 'division'
                && (operands[0].value.denominator > 1 || operands[1].value.denominator > 1)));
    }
    if (value.profile === 'form') {
        const {factor, reference, adjustment} = value;
        const product = expression.left.kind === 'group' ? expression.left.expression : expression.left;
        return expression.operation === 'subtraction' && product.kind === 'binary' && product.operation === 'multiplication'
            && isLiteral(factor) && isLiteral(reference) && isLiteral(adjustment) && isEquivalentForm(value.conversion, factor)
            && isOperand(product.left, factor) && isOperand(product.right, reference) && isOperand(expression.right, adjustment);
    }
    if (value.profile === 'tool') {
        const {axis, positions, displacements} = value;
        if (!isSignedRationalAxis(axis) || !Array.isArray(positions) || positions.length !== 3
            || !Array.isArray(displacements) || displacements.length !== 2) return false;
        const [start, middle, end] = positions;
        const [first, second] = displacements;
        const initial = expression.left.kind === 'group' ? expression.left.expression : expression.left;
        return isSignedRationalLocation(start, axis) && isSignedRationalLocation(middle, axis) && isSignedRationalLocation(end, axis)
            && isLiteral(first) && isLiteral(second) && expression.operation === 'addition' && initial.kind === 'binary'
            && initial.operation === 'addition' && initial.left.kind === 'number' && sameValue(initial.left.value, start.value)
            && isOperand(initial.right, first) && isOperand(expression.right, second)
            && isSum(start.value, first.value, middle.value) && isSum(middle.value, second.value, end.value) && sameValue(end.value, finalValue);
    }
    if (value.profile === 'calculator-tool') {
        const {positions, displacements} = value;
        if (!Array.isArray(positions) || positions.length !== 4 || !Array.isArray(displacements) || displacements.length !== 3) return false;
        const [start, afterFirst, afterSecond, end] = positions;
        const [first, second, third] = displacements;
        const firstTwo = expression.left.kind === 'group' ? expression.left.expression : null;
        const firstMove = firstTwo?.kind === 'binary' && firstTwo.left.kind === 'group' ? firstTwo.left.expression : null;
        return isCanonicalSignedRational(start) && isCanonicalSignedRational(afterFirst)
            && isCanonicalSignedRational(afterSecond) && isCanonicalSignedRational(end)
            && isLiteral(first) && isLiteral(second) && isLiteral(third)
            && first.notation.kind === 'decimal' && second.notation.kind === 'decimal' && third.notation.kind === 'decimal'
            && expression.operation === 'addition' && firstTwo?.kind === 'binary' && firstTwo.operation === 'addition'
            && firstMove?.kind === 'binary' && firstMove.operation === 'addition'
            && firstMove.left.kind === 'number' && sameValue(firstMove.left.value, start)
            && isOperand(firstMove.right, first) && isOperand(firstTwo.right, second) && isOperand(expression.right, third)
            && isSum(start, first.value, afterFirst) && isSum(afterFirst, second.value, afterSecond)
            && isSum(afterSecond, third.value, end) && sameValue(end, finalValue);
    }
    if (value.profile !== 'estimate') return false;
    const {lower, upper, proposed} = value;
    return isExactNumericCalculation(lower) && isExactNumericCalculation(upper) && isLiteral(proposed)
        && compareSignedRationals(lower.finalValue, finalValue) <= 0 && compareSignedRationals(finalValue, upper.finalValue) <= 0;
}
