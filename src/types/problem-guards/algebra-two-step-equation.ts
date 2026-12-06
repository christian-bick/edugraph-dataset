import type {AlgebraicEquationProblem, AlgebraicScalar, ElementaryEquationSolutionWitness, ExactNumericLiteral,
    ExactSymbolicExpressionNode as Node} from '../problems.ts';
import {equalAffineScalars} from './algebra-affine.ts';
import {isAlgebraicEquationProblem, sameStatementEvidence, validTransformations} from './algebra-statement.ts';
import {isStatementAssignmentCheck} from './algebra-statement-core.ts';
import {isExactNumericCalculation} from './exact-numeric-calculation.ts';
import {isRecord} from './values.ts';

export type TwoStepEquationProblem = AlgebraicEquationProblem & Required<Pick<AlgebraicEquationProblem, 'twoStep'>> & Readonly<{
    solutionWitness: Extract<ElementaryEquationSolutionWitness, {kind: 'isolated-variable'}> & {admissible: true};
}>;
type Evidence = TwoStepEquationProblem['twoStep'];
type Literals = Readonly<{p: ExactNumericLiteral; q: ExactNumericLiteral; r: ExactNumericLiteral}>;

function originalLiterals({original, form}: Evidence, symbolId: string): Literals | undefined {
    const {left, right} = original;
    if (left.kind !== 'binary' || right.kind !== 'number') return;
    if (form === 'scaled-then-added' && left.operation === 'addition' && left.right.kind === 'number'
        && left.left.kind === 'binary' && left.left.operation === 'multiplication' && left.left.left.kind === 'number'
        && left.left.right.kind === 'variable' && left.left.right.symbolId === symbolId) {
        return {p: left.left.left, q: left.right, r: right};
    }
    if (form === 'added-then-scaled' && left.operation === 'multiplication' && left.left.kind === 'number'
        && left.right.kind === 'group' && left.right.expression.kind === 'binary' && left.right.expression.operation === 'addition'
        && left.right.expression.left.kind === 'variable' && left.right.expression.left.symbolId === symbolId
        && left.right.expression.right.kind === 'number') {
        return {p: left.left, q: left.right.expression.right, r: right};
    }
}

const sameValue = (node: Node, literal: ExactNumericLiteral): boolean => node.kind === 'number'
    && equalAffineScalars(node.value, literal.value);
const positive = (value: AlgebraicScalar): boolean => value.numerator > 0;
const money = (value: AlgebraicScalar): boolean => 100 % value.denominator === 0;

function validArithmetic(evidence: Evidence, {p, q, r}: Literals, solution: AlgebraicScalar): boolean {
    if (!isExactNumericCalculation(evidence.arithmetic)) return false;
    const {expression, finalValue} = evidence.arithmetic;
    const scalarFirst = evidence.form === 'added-then-scaled';
    const first = expression.kind === 'binary' && expression.left.kind === 'group' ? expression.left.expression : null;
    return expression.kind === 'binary' && expression.operation === (scalarFirst ? 'subtraction' : 'division')
        && first?.kind === 'binary' && first.operation === (scalarFirst ? 'division' : 'subtraction')
        && sameValue(first.left, r) && sameValue(first.right, scalarFirst ? p : q)
        && sameValue(expression.right, scalarFirst ? q : p) && equalAffineScalars(finalValue, solution);
}

function validStory(evidence: Evidence, {p, q, r}: Literals, data: AlgebraicEquationProblem, solution: AlgebraicScalar): boolean {
    const {story} = evidence;
    if (story === undefined) return true;
    if (!isRecord(story) || data.ambientDomain.kind !== 'numeric' || !data.ambientDomain.values.lower
        || data.ambientDomain.values.lower.value.numerator !== 0 || !data.ambientDomain.values.lower.inclusive
        || ![p.value, q.value, r.value, solution].every(positive) || !money(q.value) || !money(r.value)) return false;
    if (story.kind === 'taxi-fare') return evidence.form === 'scaled-then-added' && money(p.value);
    return story.kind === 'ticket-bundle' && evidence.form === 'added-then-scaled'
        && p.value.denominator === 1 && p.value.numerator >= 2 && money(solution);
}

/** Prove both written inverse steps and the arithmetic comparison from the same original equation. */
export function isTwoStepEquationProblem(value: unknown): value is TwoStepEquationProblem {
    try {
        if (!isAlgebraicEquationProblem(value) || !isRecord(value.twoStep) || value.solutionWitness.kind !== 'isolated-variable'
            || !value.solutionWitness.admissible || value.solutionWitness.transformations.length !== 1) return false;
        const evidence = value.twoStep;
        const {original, firstTransformation, originalCheck} = evidence;
        const {algebraicValue: solution, transformations: [second]} = value.solutionWitness;
        if (!isRecord(original) || !isRecord(firstTransformation)
            || !sameStatementEvidence(firstTransformation.after, value.statement)
            || !validTransformations([firstTransformation, second], original, value.variable, solution)) return false;
        const literals = originalLiterals(evidence, value.variable.symbolId);
        if (!literals || literals.p.value.numerator === 0 || literals.p.value.numerator === literals.p.value.denominator
            || literals.q.value.numerator === 0) return false;
        const {p, q} = literals;
        const expectedOrder = evidence.form === 'scaled-then-added'
            ? firstTransformation.kind === 'subtract-same-addend' && equalAffineScalars(firstTransformation.operand, q.value)
                && second.kind === 'divide-by-nonzero-coefficient' && equalAffineScalars(second.divisor, p.value)
            : firstTransformation.kind === 'divide-by-nonzero-coefficient' && equalAffineScalars(firstTransformation.divisor, p.value)
                && second.kind === 'subtract-same-addend' && equalAffineScalars(second.operand, q.value);
        return expectedOrder && validArithmetic(evidence, literals, solution) && validStory(evidence, literals, value, solution)
            && isStatementAssignmentCheck(originalCheck, original, value.variable, value.ambientDomain)
            && equalAffineScalars(originalCheck.binding.value, solution) && originalCheck.comparison.truth;
    } catch { return false; }
}
