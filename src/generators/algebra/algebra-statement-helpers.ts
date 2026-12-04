import {GeneratorValidationError} from '../../lib/errors.ts';
import type {AlgebraicEquationProblem, AlgebraicInequalityProblem, AlgebraicNotation, AlgebraicScalar,
    AmbientStatementSolution, ElementaryEquationForm, ElementaryEquationSolutionWitness, ExactAlgebraicStatement,
    ExactEquation, ExactStrictInequality, RestrictedIntervalSolution, SignedRationalAxis, StatementAmbientDomain,
    StatementAssignmentCheck, StatementBinding, StatementCandidate, StatementSolutionCardinality} from '../../types/problems.ts';
import {isCoordinateNotation} from '../coordinate/coordinate-helpers.ts';
import {isSignedRationalAxis, makeSignedRationalLocation} from '../number/signed-rational-axis-helpers.ts';
import {isCanonicalSignedRational} from '../number/signed-rational-helpers.ts';
import {addAffineScalars, affineScalar, subtractAffineScalars} from './algebra-affine-helpers.ts';
import {buildStatementAssignmentCheck} from './algebra-statement-core-helpers.ts';
import {isElementaryEquationContext, isStatementAmbientDomain, isStatementDomainMember,
    isStrictThresholdContext} from '../../types/problem-guards/algebra-statement-core.ts';
import {inspectAlgebraicExpression} from './algebra-syntax-helpers.ts';
import type {StatementVariable, StatementSolutionSet, StatementInterval} from '../../types/problem-guards/algebra-statement.ts';
import {statementScalarKey, sameStatementEvidence, sameSolutionSet, statementDomainSet, solveElementaryEquation,
    statementDeclaration, solutionLineValues, elementaryEquationForm, strictInequalityBound,
    solveStrictInequality} from '../../types/problem-guards/algebra-statement.ts';
import {withAlgebraValidation} from './algebra-validation.ts';
import {isDenseArray, isRecord, isTrimmedNonemptyString} from '../../types/problem-guards/values.ts';
import {equalAffineScalars} from '../../types/problem-guards/algebra-affine.ts';

type BaseInput = Readonly<{
    variable: StatementVariable;
    ambientDomain: StatementAmbientDomain;
    candidateUniverse: readonly [StatementCandidate, ...StatementCandidate[]];
    assignment: StatementBinding;
}>;
export type EquationBuildInput = BaseInput & Readonly<{statement: ExactEquation; context: AlgebraicEquationProblem['context']}>;
export type InequalityBuildInput = BaseInput & Readonly<{statement: ExactStrictInequality; context: AlgebraicInequalityProblem['context']; axis: SignedRationalAxis}>;
const zero: AlgebraicScalar = {numerator: 0, denominator: 1}, one: AlgebraicScalar = {numerator: 1, denominator: 1};
const fail = (message: string): never => { throw new GeneratorValidationError('algebra-statements', message); };
const require = (condition: unknown, message: string): void => { if (!condition) fail(message); };
const notation = (value: AlgebraicScalar): AlgebraicNotation => value.denominator === 1
    ? {kind: 'integer', numeral: String(value.numerator)} : {kind: 'fraction', numerator: value.numerator, denominator: value.denominator};
const cardinality = (set: StatementSolutionSet): StatementSolutionCardinality => set.kind === 'finite' ? {kind: 'finite', count: set.values.length} : {kind: 'infinite'};

function baseChecks(input: BaseInput, statement: ExactAlgebraicStatement): {
    candidateChecks: AlgebraicEquationProblem['candidateChecks']; ambientChecks: readonly StatementAssignmentCheck[];
    restrictedSolutions: AlgebraicEquationProblem['restrictedSolutions']
} {
    require(isStatementAmbientDomain(input.ambientDomain) && isDenseArray(input.candidateUniverse) && input.candidateUniverse.length > 0, 'Expected a nonempty domain and candidate universe.');
    const ids = new Set<string>(), values = new Set<string>();
    const candidateChecks = input.candidateUniverse.map(candidate => {
        require(isRecord(candidate) && isTrimmedNonemptyString(candidate.id) && !ids.has(candidate.id) && isCanonicalSignedRational(candidate.value)
            && !values.has(statementScalarKey(candidate.value)) && isCoordinateNotation(candidate.value, candidate.notation), 'Candidate ids and admitted exact values must be unique.');
        ids.add(candidate.id); values.add(statementScalarKey(candidate.value));
        return {...buildStatementAssignmentCheck(statement, input.variable, input.ambientDomain,
            {symbolId: input.variable.symbolId, value: candidate.value, notation: candidate.notation}), candidateId: candidate.id};
    });
    require(candidateChecks.some(row => sameStatementEvidence(row.binding, input.assignment)), 'The supplied assignment must exactly match a candidate binding, including notation.');
    const selected = candidateChecks.filter(row => row.comparison.truth);
    const ambientChecks = input.ambientDomain.kind === 'numeric' ? [] : input.ambientDomain.values.map(value =>
        buildStatementAssignmentCheck(statement, input.variable, input.ambientDomain, {symbolId: input.variable.symbolId, value, notation: notation(value)}));
    return {candidateChecks: [candidateChecks[0]!, ...candidateChecks.slice(1)], ambientChecks,
        restrictedSolutions: {candidateIds: selected.map(row => row.candidateId), values: selected.map(row => row.binding.value)}};
}

/** Construct an excluded-point-free open rational gap, not a finite sample claiming infinity. */
function gap(set: StatementInterval): RestrictedIntervalSolution['infiniteSubinterval'] {
    const boundaries = [set.lower?.value ?? null, ...set.excludedValues, set.upper?.value ?? null];
    for (let index = 0; index < boundaries.length - 1; index++) {
        try {
            const low = boundaries[index], high = boundaries[index + 1];
            const lower = low ?? (high ? subtractAffineScalars(high, one) : zero);
            const upper = high ?? addAffineScalars(lower, one);
            const interior = affineScalar(BigInt(lower.numerator) * BigInt(upper.denominator) + BigInt(upper.numerator) * BigInt(lower.denominator),
                2n * BigInt(lower.denominator) * BigInt(upper.denominator));
            return {lower, upper, interior};
        } catch { /* Another gap may have safe exact storage even when this one does not. */ }
    }
    return fail('The infinite interval has no safely representable gap witness.');
}
function buildAmbient(set: StatementSolutionSet, domain: StatementAmbientDomain, bound: AlgebraicInequalityProblem['bound']): AmbientStatementSolution {
    if (set.kind === 'finite' && set.values.length === 0) return {kind: 'empty', reason: 'domain-excluded-by-bound'};
    if (sameSolutionSet(set, statementDomainSet(domain))) return {kind: 'all-domain', reason: 'domain-entirely-satisfies-bound'};
    if (set.kind === 'finite') return set.values.length === 1 ? {kind: 'singleton', value: set.values[0]!, notation: notation(set.values[0]!)}
        : {kind: 'finite', values: [set.values[0]!, ...set.values.slice(1)]};
    if (domain.kind === 'numeric' && domain.values.lower === null && domain.values.upper === null && domain.values.excludedValues.length === 0) {
        return {kind: 'ray', boundary: bound.value, direction: bound.direction, boundaryIncluded: false,
            infiniteFamily: {kind: 'boundary-plus-positive-integer-step', base: bound.value, direction: bound.direction === 'less' ? 'subtract' : 'add', step: one}};
    }
    return {...set, infiniteSubinterval: gap(set)};
}

function buildEquationWitness(input: EquationBuildInput, form: ElementaryEquationForm, math: ReturnType<typeof solveElementaryEquation>): ElementaryEquationSolutionWitness {
    if (math.exceptional === 'zero' && form.kind === 'multiplicative') return {kind: 'zero-coefficient', coefficient: form.coefficient, constant: form.total,
        constantTruth: form.total.numerator === 0, classification: form.total.numerator === 0 ? 'all-domain' : 'empty'};
    if (math.exceptional === 'nonnegative' && form.kind === 'additive') return {kind: 'nonnegative-addend-exceeds-total', addend: form.addend,
        total: form.total, addendGreaterThanTotal: true};
    const root = math.root!, rootNotation = notation(root), ids = new Set([...inspectAlgebraicExpression(input.statement.left, statementDeclaration(input.variable).symbols),
        ...inspectAlgebraicExpression(input.statement.right, statementDeclaration(input.variable).symbols)].map(node => node.id));
    let id = 'isolated-result'; while (ids.has(id)) id += '-next';
    const after: ExactEquation = {operator: 'equal', left: {kind: 'variable', id: form.variableNodeId, symbolId: input.variable.symbolId},
        right: {kind: 'number', id, value: root, notation: rootNotation}};
    const transformation = form.kind === 'additive' ? {kind: 'subtract-same-addend' as const, before: input.statement, operand: form.addend, after, rightDifference: root}
        : {kind: 'divide-by-nonzero-coefficient' as const, before: input.statement, divisor: form.coefficient, after, rightQuotient: root};
    const admissible = isStatementDomainMember(root, input.ambientDomain);
    return {kind: 'isolated-variable', transformations: [transformation], algebraicValue: root, admissible,
        verification: admissible ? buildStatementAssignmentCheck(input.statement, input.variable, input.ambientDomain,
            {symbolId: input.variable.symbolId, value: root, notation: rootNotation}) : null};
}
function buildLine(axis: SignedRationalAxis, boundary: AlgebraicScalar, domain: StatementAmbientDomain): AlgebraicInequalityProblem['solutionLine'] {
    require(isSignedRationalAxis(axis), 'Expected a coherent exact scaled axis.');
    const location = (value: AlgebraicScalar) => {
        const tick = axis.ticks.findIndex(other => equalAffineScalars(other, value));
        require(tick >= 0, 'The axis must supply every boundary, domain endpoint, member and relevant excluded point.');
        return makeSignedRationalLocation(axis, tick);
    };
    return {axis, boundary: location(boundary), auxiliaryLocations: solutionLineValues(domain, boundary).map(location)};
}

export const buildAlgebraicEquationProblem = withAlgebraValidation('algebra-statements', (input: EquationBuildInput): AlgebraicEquationProblem => {
    const form = elementaryEquationForm(input.statement, input.variable);
    require(isStatementAmbientDomain(input.ambientDomain) && isElementaryEquationContext(input.context, input.statement, form, input.ambientDomain), 'Invalid elementary equation context or domain.');
    const checks = baseChecks(input, input.statement), math = solveElementaryEquation(form, input.ambientDomain);
    const ambientSolution: AmbientStatementSolution = math.exceptional === 'zero' ? form.total.numerator === 0 ? {kind: 'all-domain', reason: 'constant-identity'}
        : {kind: 'empty', reason: 'constant-contradiction'} : math.set.kind === 'finite' && math.set.values.length === 0
            ? {kind: 'empty', reason: 'outside-domain'} : {kind: 'singleton', value: math.root!, notation: notation(math.root!)};
    return structuredClone({kind: 'algebra-equations', variable: input.variable, ambientDomain: input.ambientDomain, statement: input.statement,
        candidateUniverse: input.candidateUniverse, assignment: input.assignment, ...checks, ambientSolution, solutionCardinality: cardinality(math.set),
        form, solutionWitness: buildEquationWitness(input, form, math), context: input.context});
});
export const buildAlgebraicInequalityProblem = withAlgebraValidation('algebra-statements', (input: InequalityBuildInput): AlgebraicInequalityProblem => {
    const bound = strictInequalityBound(input.statement, input.variable);
    require(isStatementAmbientDomain(input.ambientDomain) && isStrictThresholdContext(input.context, bound, input.ambientDomain), 'Invalid strict threshold context or domain.');
    const checks = baseChecks(input, input.statement), set = solveStrictInequality(bound, input.ambientDomain);
    return structuredClone({kind: 'algebra-inequalities', variable: input.variable, ambientDomain: input.ambientDomain, statement: input.statement,
        candidateUniverse: input.candidateUniverse, assignment: input.assignment, ...checks,
        ambientSolution: buildAmbient(set, input.ambientDomain, bound), solutionCardinality: cardinality(set),
        bound, solutionLine: buildLine(input.axis, bound.value, input.ambientDomain), context: input.context});
});
