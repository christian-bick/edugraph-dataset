import type {AffineEquationExpression, AffineEquationReduction, AffineEquationSyntax, SingleVariableAffineProblem} from '../grade-08-equations.ts';
import type {AlgebraicNotation, ExactAlgebraicStatement, ExactSymbolicExpressionNode, SignedRational, StatementAmbientDomain} from '../problems.ts';
import {addAffineScalars, divideAffineScalars, equalAffineScalars, multiplyAffineScalars, subtractAffineScalars} from './algebra-affine.ts';
import {isStatementAssignmentCheck} from './algebra-statement-core.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord} from './values.ts';

type Coefficients = readonly [variable: SignedRational, constant: SignedRational];

const zero: SignedRational = {numerator: 0, denominator: 1};
const one: SignedRational = {numerator: 1, denominator: 1};

export const gradeEightAffineVariable = {symbolId: 'x', symbol: 'x'};
export const gradeEightAffineDomain: StatementAmbientDomain = {
    kind: 'numeric', values: {kind: 'rational', lower: null, upper: null, excludedValues: []}
};

export const gradeEightAffineNotation = (value: SignedRational): AlgebraicNotation => value.denominator === 1
    ? {kind: 'integer', numeral: String(value.numerator)}
    : {kind: 'fraction', numerator: value.numerator, denominator: value.denominator};

function exactExpression(expression: AffineEquationExpression, id: string): ExactSymbolicExpressionNode {
    const number = (literalId: string, value: SignedRational): ExactSymbolicExpressionNode =>
        ({id: literalId, kind: 'number', value, notation: gradeEightAffineNotation(value)});
    switch (expression.kind) {
        case 'constant': return number(id, expression.coefficient);
        case 'variable': {
            if (equalAffineScalars(expression.coefficient, one)) return {id, kind: 'variable', symbolId: gradeEightAffineVariable.symbolId};
            const variable = {id: id + '-variable', kind: 'variable', symbolId: gradeEightAffineVariable.symbolId} as const;
            if (expression.coefficient.numerator === -1 && expression.coefficient.denominator === 1) {
                return {id, kind: 'negation', operand: variable};
            }
            return {id, kind: 'binary', operation: 'multiplication', left: number(id + '-coefficient', expression.coefficient), right: variable};
        }
        case 'product':
            return {id, kind: 'binary', operation: 'multiplication', left: number(id + '-factor', expression.factor),
                right: {id: id + '-group', kind: 'group', expression: exactExpression(expression.expression, id + '-expression')}};
        case 'sum': {
            const [first, ...rest] = expression.terms;
            return rest.reduce<ExactSymbolicExpressionNode>((left, term, index) => {
                const right = exactExpression(term, id + '-term-' + (index + 1));
                const sumId = id + '-sum-' + index;
                // Keep subtraction visible where the authored term has an explicit leading minus.
                if (right.kind === 'negation') return {id: sumId, kind: 'binary', operation: 'subtraction', left, right: right.operand};
                return {id: sumId, kind: 'binary', operation: 'addition', left, right};
            }, exactExpression(first, id + '-term-0'));
        }
    }
}

/** Adapt the original expression tree, preserving grouping and each variable occurrence. */
export function gradeEightAffineStatement(equation: AffineEquationSyntax): ExactAlgebraicStatement {
    return {operator: 'equal', left: exactExpression(equation.left, 'left'), right: exactExpression(equation.right, 'right')};
}

export function affineCoefficients(expression: AffineEquationExpression): Coefficients {
    switch (expression.kind) {
        case 'variable': return [expression.coefficient, zero];
        case 'constant': return [zero, expression.coefficient];
        case 'product': {
            const [a, b] = affineCoefficients(expression.expression);
            return [multiplyAffineScalars(expression.factor, a), multiplyAffineScalars(expression.factor, b)];
        }
        case 'sum': return expression.terms.reduce<Coefficients>(([a, b], term) => {
            const [da, db] = affineCoefficients(term);
            return [addAffineScalars(a, da), addAffineScalars(b, db)];
        }, [zero, zero]);
    }
}

function isExpression(value: unknown, depth = 0): value is AffineEquationExpression {
    if (!isRecord(value) || depth > 3) return false;
    if (value.kind === 'constant' || value.kind === 'variable') return isCanonicalSignedRational(value.coefficient);
    if (value.kind === 'product') return isCanonicalSignedRational(value.factor) && isExpression(value.expression, depth + 1);
    return value.kind === 'sum' && isDenseArray(value.terms) && value.terms.length >= 2 && value.terms.length <= 4
        && value.terms.every(term => isExpression(term, depth + 1));
}

function isEquation(value: unknown): value is AffineEquationSyntax {
    return isRecord(value) && isExpression(value.left) && isExpression(value.right);
}

function isReduction(value: unknown): value is AffineEquationReduction {
    if (!isRecord(value) || !isEquation(value.equation)) return false;
    if (value.kind === 'distribute' || value.kind === 'collect') return value.operand === undefined;
    return (value.kind === 'subtract-variable-term' || value.kind === 'subtract-constant' || value.kind === 'divide-by-coefficient')
        && isCanonicalSignedRational(value.operand) && value.operand.numerator !== 0;
}

function reductionCoefficients([a, b]: Coefficients, {kind, operand}: AffineEquationReduction): Coefficients {
    switch (kind) {
        case 'distribute':
        case 'collect':
            return [a, b];
        case 'subtract-variable-term':
            return [subtractAffineScalars(a, operand!), b];
        case 'subtract-constant':
            return [a, subtractAffineScalars(b, operand!)];
        case 'divide-by-coefficient':
            return [divideAffineScalars(a, operand!), divideAffineScalars(b, operand!)];
    }
}

function coefficientsMatch(expected: Coefficients, expression: AffineEquationExpression): boolean {
    const [a, b] = affineCoefficients(expression);
    return equalAffineScalars(expected[0], a) && equalAffineScalars(expected[1], b);
}

const hasProduct = (expression: AffineEquationExpression): boolean => expression.kind === 'product'
    || (expression.kind === 'sum' && expression.terms.some(hasProduct));

function hasLikeTerms(expression: AffineEquationExpression): boolean {
    if (expression.kind !== 'sum') return false;
    const terms = expression.terms;
    return terms.some(hasLikeTerms) || terms.filter(term => term.kind === 'variable').length > 1
        || terms.filter(term => term.kind === 'constant').length > 1;
}

function validatesReduction(before: AffineEquationSyntax, reduction: AffineEquationReduction): boolean {
    const {equation: after, kind} = reduction;
    if (kind === 'distribute' && (!hasProduct(before.left) || hasProduct(after.left))) return false;
    if (kind === 'collect' && (!hasLikeTerms(before.left) || hasLikeTerms(after.left))) return false;
    return coefficientsMatch(reductionCoefficients(affineCoefficients(before.left), reduction), after.left)
        && coefficientsMatch(reductionCoefficients(affineCoefficients(before.right), reduction), after.right);
}

export function isSingleVariableAffineProblem(value: unknown): value is SingleVariableAffineProblem {
    try {
        if (!isRecord(value) || value.kind !== 'single-variable-affine-equations'
            || (value.profile !== 'construct' && value.profile !== 'classify' && value.profile !== 'solve')
            || (value.shape !== 'unrestricted' && value.shape !== 'one' && value.shape !== 'both')
            || (value.profile !== 'construct' && value.shape === 'unrestricted')
            || !isEquation(value.equation) || !isDenseArray(value.reductions) || !isRecord(value.solution)) return false;
        let final = value.equation;
        for (const step of value.reductions) {
            if (!isReduction(step) || !validatesReduction(final, step)) return false;
            final = step.equation;
        }
        const [leftCoefficient, leftConstant] = affineCoefficients(final.left);
        const [rightCoefficient, rightConstant] = affineCoefficients(final.right);
        if (!equalAffineScalars(rightCoefficient, zero)) return false;
        if (value.solution.kind === 'one') {
            const solution = value.solution.value;
            return equalAffineScalars(leftCoefficient, one) && equalAffineScalars(leftConstant, zero)
                && isCanonicalSignedRational(solution) && equalAffineScalars(solution, rightConstant)
                && isStatementAssignmentCheck(value.substitution, gradeEightAffineStatement(value.equation), gradeEightAffineVariable, gradeEightAffineDomain)
                && equalAffineScalars(solution, value.substitution.binding.value) && value.substitution.comparison.truth;
        }
        if (value.profile === 'solve' || value.substitution !== null || !equalAffineScalars(leftCoefficient, zero)) return false;
        return value.solution.kind === (equalAffineScalars(leftConstant, rightConstant) ? 'all' : 'none');
    } catch { return false; }
}
