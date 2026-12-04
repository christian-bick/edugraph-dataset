import {GeneratorValidationError} from '../../lib/errors.ts';
import type {ExactAlgebraicStatement, ExactSymbolicExpressionNode as Node, StatementAmbientDomain,
    StatementAssignmentCheck, StatementBinding, StatementOccurrenceReplacement, StatementSideEvaluation,
    StatementSolutionCardinality} from '../../types/problems.ts';
import {buildExactNumericCalculation} from '../arithmetic/exact-numeric-calculation-helpers.ts';
import {equalAffineScalars} from './algebra-affine-helpers.ts';
import {isStatementAmbientDomain, substituteStatementBinding, inspectStatement, isStatementBinding,
    statementComparisonIsTrue} from '../../types/problem-guards/algebra-statement-core.ts';
import type {StatementVariable} from '../../types/problem-guards/algebra-statement-core.ts';
import {withAlgebraValidation} from './algebra-validation.ts';

const fail = (message: string): never => { throw new GeneratorValidationError('algebra-statements', message); };
const require = (condition: unknown, message = 'Invalid exact algebraic statement evidence.'): void => { if (!condition) fail(message); };
const numericPolicy = {domain: 'rational' as const, maximumAbsoluteValue: {numerator: Number.MAX_SAFE_INTEGER, denominator: 1},
    maximumNodes: Number.MAX_SAFE_INTEGER, maximumDepth: Number.MAX_SAFE_INTEGER, maximumExponent: 0};

/** Cardinality of the AMBIENT universe, independent of any finite candidate sample. */
export function statementDomainCardinality(domain: StatementAmbientDomain): StatementSolutionCardinality {
    require(isStatementAmbientDomain(domain), 'Expected a nonempty rational ambient domain.');
    if (domain.kind === 'finite') return {kind: 'finite', count: domain.values.length};
    return domain.values.lower && domain.values.upper && equalAffineScalars(domain.values.lower.value, domain.values.upper.value)
        ? {kind: 'finite', count: 1} : {kind: 'infinite'};
}
function sideWork(expression: Node, binding: StatementBinding): StatementSideEvaluation {
    const replacements: StatementOccurrenceReplacement[] = [];
    const numeric = substituteStatementBinding(expression, binding, replacements);
    return {replacements, calculation: buildExactNumericCalculation(numeric, numericPolicy)};
}

/** A single admissible assignment; it need not have a candidate ID or be the unique solution. */
export const buildStatementAssignmentCheck = withAlgebraValidation('algebra-statements', (statement: ExactAlgebraicStatement, variable: StatementVariable,
    domain: StatementAmbientDomain, binding: StatementBinding): StatementAssignmentCheck => {
    inspectStatement(statement, variable, domain);
    require(isStatementBinding(binding, variable, domain), 'Expected one exact admissible variable binding.');
    const left = sideWork(statement.left, binding), right = sideWork(statement.right, binding);
    const leftValue = left.calculation.finalValue, rightValue = right.calculation.finalValue;
    return {binding, left, right, comparison: {operator: statement.operator, leftValue, rightValue,
        truth: statementComparisonIsTrue(statement.operator, leftValue, rightValue)}};
});
