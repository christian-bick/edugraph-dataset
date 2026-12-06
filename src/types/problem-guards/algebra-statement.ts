import {AlgebraEvidenceError} from './algebra-evidence-error.ts';
import type {AlgebraicDomainBound, AlgebraicEquationProblem, AlgebraicInequalityProblem, AlgebraicScalar,
    AmbientStatementSolution, CommonAffineDomain, ElementaryEquationForm, ExactAlgebraicStatement, ExactEquation,
    ExactStrictInequality, ExactSymbolicExpressionNode as Node, SignedRationalAxis, StatementAmbientDomain} from '../problems.ts';
import {isCoordinateNotation} from './coordinate.ts';
import {isSignedRationalAxis, isSignedRationalLocation} from './signed-rational-axis.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {compareAffineScalars, divideAffineScalars, equalAffineNormalForms, equalAffineScalars,
    normalizeAffineExpression, subtractAffineScalars} from './algebra-affine.ts';
import {isElementaryEquationContext, isStatementAmbientDomain, isStatementAssignmentCheck, isStatementDomainMember,
    isStrictThresholdContext} from './algebra-statement-core.ts';
import {inspectAlgebraicExpression} from './algebra-syntax.ts';
import {isDenseArray, isRecord, isTrimmedNonemptyString} from './values.ts';

export type StatementVariable = AlgebraicEquationProblem['variable'];
export type StatementInterval = Readonly<{kind: 'interval'; lower: AlgebraicDomainBound | null; upper: AlgebraicDomainBound | null; excludedValues: readonly AlgebraicScalar[]}>;
export type StatementSolutionSet = StatementInterval | Readonly<{kind: 'finite'; values: readonly AlgebraicScalar[]}>;
const fail = (message: string): never => { throw new AlgebraEvidenceError('algebra-statements', message); };
const require = (condition: unknown, message: string): void => { if (!condition) fail(message); };
export const statementScalarKey = (value: AlgebraicScalar): string => `${value.numerator}/${value.denominator}`;
const ungroup = (node: Node): Node => node.kind === 'group' ? ungroup(node.expression) : node;
export function sameStatementEvidence(expected: unknown, value: unknown): boolean {
    if (Object.is(expected, value)) return true;
    if (Array.isArray(expected)) return isDenseArray(value) && expected.length === value.length && expected.every((item, index) => sameStatementEvidence(item, value[index]));
    return isRecord(expected) && isRecord(value) && Object.keys(expected).length === Object.keys(value).length
        && Object.keys(expected).every(field => Object.hasOwn(value, field) && sameStatementEvidence(expected[field], value[field]));
}
export function statementDeclaration(variable: StatementVariable): CommonAffineDomain {
    return {domainId: 'statement-proof', kind: 'independent-rational-variables', symbols: [{...variable,
        domain: {kind: 'rational', lower: null, upper: null, excludedValues: []}}]};
}
function syntax(statement: unknown, variable: StatementVariable): asserts statement is ExactAlgebraicStatement {
    require(isRecord(statement) && ['equal', 'less', 'greater'].includes(statement.operator as string), 'Expected an exact algebraic relation.');
    const value = statement as ExactAlgebraicStatement, symbols = statementDeclaration(variable).symbols;
    for (const side of [value.left, value.right]) require(!inspectAlgebraicExpression(side, symbols).some(node => node.kind === 'power'), 'Elementary statements have no powers.');
}
export function elementaryEquationForm(statement: ExactEquation, variable: StatementVariable): ElementaryEquationForm {
    syntax(statement, variable);
    require(statement.operator === 'equal', 'An equation must use equality.');
    const left = ungroup(statement.left), right = ungroup(statement.right);
    require(left.kind === 'binary' && right.kind === 'number', 'Expected exactly x+p=q or p*x=q.');
    const expression = left as Extract<Node, {kind: 'binary'}>, total = (right as Extract<Node, {kind: 'number'}>).value;
    const first = ungroup(expression.left), second = ungroup(expression.right);
    if (expression.operation === 'addition' && first.kind === 'variable' && second.kind === 'number' && first.symbolId === variable.symbolId) {
        return {kind: 'additive', variableNodeId: first.id, addend: second.value, total};
    }
    require(expression.operation === 'multiplication' && first.kind === 'number' && second.kind === 'variable'
        && second.symbolId === variable.symbolId, 'Expected exactly x+p=q or p*x=q.');
    return {kind: 'multiplicative', variableNodeId: second.id, coefficient: (first as Extract<Node, {kind: 'number'}>).value, total};
}
export function strictInequalityBound(statement: ExactStrictInequality, variable: StatementVariable): AlgebraicInequalityProblem['bound'] {
    syntax(statement, variable);
    require(['less', 'greater'].includes(statement.operator) && statement.left.kind === 'variable' && statement.left.symbolId === variable.symbolId
        && statement.right.kind === 'number', 'A strict bound must be exactly x<c or x>c.');
    const right = statement.right as Extract<Node, {kind: 'number'}>;
    return {variableNodeId: statement.left.id, value: right.value, notation: right.notation, direction: statement.operator};
}

/** Canonical set comparison absorbs excluded endpoints, while preserving every interior hole. */
function interval(lower: AlgebraicDomainBound | null, upper: AlgebraicDomainBound | null, exclusions: readonly AlgebraicScalar[]): StatementSolutionSet {
    if (lower && upper) {
        const comparison = compareAffineScalars(lower.value, upper.value);
        if (comparison > 0 || comparison === 0 && (!lower.inclusive || !upper.inclusive || exclusions.some(value => equalAffineScalars(value, lower.value)))) return {kind: 'finite', values: []};
        if (comparison === 0) return {kind: 'finite', values: [lower.value]};
    }
    const low = lower && exclusions.some(value => equalAffineScalars(value, lower.value)) ? {...lower, inclusive: false} : lower;
    const high = upper && exclusions.some(value => equalAffineScalars(value, upper.value)) ? {...upper, inclusive: false} : upper;
    const holes = exclusions.filter(value => (!low || compareAffineScalars(value, low.value) > 0) && (!high || compareAffineScalars(value, high.value) < 0)).sort(compareAffineScalars);
    return {kind: 'interval', lower: low, upper: high, excludedValues: holes};
}
export function statementDomainSet(domain: StatementAmbientDomain): StatementSolutionSet {
    return domain.kind === 'finite' ? {kind: 'finite', values: domain.values} : interval(domain.values.lower, domain.values.upper, domain.values.excludedValues);
}
export function sameSolutionSet(first: StatementSolutionSet, second: StatementSolutionSet): boolean {
    if (first.kind === 'finite' && second.kind === 'finite') return first.values.length === second.values.length
        && first.values.every(value => second.values.some(other => equalAffineScalars(value, other)));
    return first.kind === 'interval' && second.kind === 'interval' && sameStatementEvidence(first.lower, second.lower) && sameStatementEvidence(first.upper, second.upper)
        && first.excludedValues.length === second.excludedValues.length && first.excludedValues.every((value, index) => equalAffineScalars(value, second.excludedValues[index]!));
}
function nonnegative(domain: StatementAmbientDomain): boolean {
    return domain.kind === 'finite' ? domain.values.every(value => value.numerator >= 0)
        : domain.values.lower !== null && domain.values.lower.value.numerator >= 0;
}
export function solveElementaryEquation(form: ElementaryEquationForm, domain: StatementAmbientDomain): {set: StatementSolutionSet; root: AlgebraicScalar | null; exceptional: 'zero' | 'nonnegative' | null} {
    if (form.kind === 'multiplicative' && form.coefficient.numerator === 0) return {set: form.total.numerator === 0 ? statementDomainSet(domain) : {kind: 'finite', values: []}, root: null, exceptional: 'zero'};
    if (form.kind === 'additive' && nonnegative(domain) && compareAffineScalars(form.addend, form.total) > 0) return {set: {kind: 'finite', values: []}, root: null, exceptional: 'nonnegative'};
    const root = form.kind === 'additive' ? subtractAffineScalars(form.total, form.addend) : divideAffineScalars(form.total, form.coefficient);
    return {set: {kind: 'finite', values: isStatementDomainMember(root, domain) ? [root] : []}, root, exceptional: null};
}
export function solveStrictInequality(bound: AlgebraicInequalityProblem['bound'], domain: StatementAmbientDomain): StatementSolutionSet {
    const trueValue = (value: AlgebraicScalar): boolean => bound.direction === 'less' ? compareAffineScalars(value, bound.value) < 0 : compareAffineScalars(value, bound.value) > 0;
    if (domain.kind === 'finite') return {kind: 'finite', values: domain.values.filter(trueValue)};
    let {lower, upper} = domain.values;
    if (bound.direction === 'less' && (!upper || compareAffineScalars(bound.value, upper.value) <= 0)) upper = {value: bound.value, inclusive: false};
    if (bound.direction === 'greater' && (!lower || compareAffineScalars(bound.value, lower.value) >= 0)) lower = {value: bound.value, inclusive: false};
    return interval(lower, upper, domain.values.excludedValues);
}
function validBase(value: AlgebraicEquationProblem | AlgebraicInequalityProblem): boolean {
    if (!isStatementAmbientDomain(value.ambientDomain) || !isDenseArray(value.candidateUniverse) || value.candidateUniverse.length === 0
        || !isDenseArray(value.candidateChecks) || value.candidateChecks.length !== value.candidateUniverse.length) return false;
    const ids = new Set<string>(), values = new Set<string>();
    for (const [index, candidate] of value.candidateUniverse.entries()) {
        if (!isRecord(candidate) || !isTrimmedNonemptyString(candidate.id) || ids.has(candidate.id) || !isCanonicalSignedRational(candidate.value)
            || values.has(statementScalarKey(candidate.value)) || !isCoordinateNotation(candidate.value, candidate.notation)) return false;
        ids.add(candidate.id); values.add(statementScalarKey(candidate.value));
        const check = value.candidateChecks[index];
        if (!isStatementAssignmentCheck(check, value.statement, value.variable, value.ambientDomain) || check.candidateId !== candidate.id
            || !sameStatementEvidence(check.binding, {symbolId: value.variable.symbolId, value: candidate.value, notation: candidate.notation})) return false;
    }
    if (!value.candidateChecks.some(check => sameStatementEvidence(check.binding, value.assignment))) return false;
    const selected = value.candidateChecks.filter(check => check.comparison.truth);
    if (!sameStatementEvidence(value.restrictedSolutions, {candidateIds: selected.map(check => check.candidateId), values: selected.map(check => check.binding.value)})) return false;
    if (!isDenseArray(value.ambientChecks)) return false;
    if (value.ambientDomain.kind === 'numeric') return value.ambientChecks.length === 0;
    const seen = new Set<string>();
    for (const check of value.ambientChecks) {
        if (!isStatementAssignmentCheck(check, value.statement, value.variable, value.ambientDomain) || seen.has(statementScalarKey(check.binding.value))) return false;
        seen.add(statementScalarKey(check.binding.value));
    }
    return value.ambientDomain.values.length === seen.size;
}
function validBound(value: unknown): value is AlgebraicDomainBound | null {
    return value === null || isRecord(value) && isCanonicalSignedRational(value.value) && typeof value.inclusive === 'boolean';
}
function uniqueScalars(value: unknown): value is AlgebraicScalar[] {
    return isDenseArray(value) && value.every(isCanonicalSignedRational) && new Set(value.map(statementScalarKey)).size === value.length;
}
function validGap(value: unknown, set: StatementInterval): boolean {
    return isRecord(value) && isCanonicalSignedRational(value.lower) && isCanonicalSignedRational(value.upper) && isCanonicalSignedRational(value.interior)
        && compareAffineScalars(value.lower, value.interior) < 0 && compareAffineScalars(value.interior, value.upper) < 0
        && (!set.lower || compareAffineScalars(value.lower, set.lower.value) >= 0) && (!set.upper || compareAffineScalars(value.upper, set.upper.value) <= 0)
        && !set.excludedValues.some(hole => compareAffineScalars(hole, value.lower as AlgebraicScalar) > 0 && compareAffineScalars(hole, value.upper as AlgebraicScalar) < 0);
}
function validAmbient(value: unknown, expected: StatementSolutionSet, domain: StatementAmbientDomain,
    bound?: AlgebraicInequalityProblem['bound'], form?: ElementaryEquationForm): value is AmbientStatementSolution {
    if (!isRecord(value)) return false;
    let supplied: StatementSolutionSet;
    if (value.kind === 'empty') {
        if (!['constant-contradiction', 'outside-domain', 'domain-excluded-by-bound'].includes(value.reason as string)) return false;
        if (value.reason === 'constant-contradiction' && !(form?.kind === 'multiplicative' && form.coefficient.numerator === 0 && form.total.numerator !== 0)) return false;
        if (value.reason === 'domain-excluded-by-bound' && !bound) return false;
        supplied = {kind: 'finite', values: []};
    } else if (value.kind === 'all-domain') {
        if (bound ? value.reason !== 'domain-entirely-satisfies-bound'
            : value.reason !== 'constant-identity' || form?.kind !== 'multiplicative' || form.coefficient.numerator !== 0 || form.total.numerator !== 0) return false;
        supplied = statementDomainSet(domain);
    } else if (value.kind === 'singleton') {
        if (!isCanonicalSignedRational(value.value) || !isCoordinateNotation(value.value, value.notation)) return false;
        supplied = {kind: 'finite', values: [value.value]};
    } else if (value.kind === 'finite') {
        if (!uniqueScalars(value.values) || value.values.length === 0) return false;
        supplied = {kind: 'finite', values: value.values};
    } else if (value.kind === 'interval') {
        if (!validBound(value.lower) || !validBound(value.upper) || !uniqueScalars(value.excludedValues)) return false;
        supplied = interval(value.lower, value.upper, value.excludedValues);
        if (supplied.kind !== 'interval' || !validGap(value.infiniteSubinterval, supplied)) return false;
    } else if (value.kind === 'ray') {
        if (!bound || domain.kind !== 'numeric' || domain.values.lower !== null || domain.values.upper !== null || domain.values.excludedValues.length !== 0
            || !isCanonicalSignedRational(value.boundary) || !equalAffineScalars(value.boundary, bound.value) || value.direction !== bound.direction || value.boundaryIncluded !== false
            || !isRecord(value.infiniteFamily) || value.infiniteFamily.kind !== 'boundary-plus-positive-integer-step'
            || !isCanonicalSignedRational(value.infiniteFamily.base) || !equalAffineScalars(value.infiniteFamily.base, bound.value)
            || !isCanonicalSignedRational(value.infiniteFamily.step) || value.infiniteFamily.step.numerator <= 0
            || value.infiniteFamily.direction !== (bound.direction === 'less' ? 'subtract' : 'add')) return false;
        supplied = interval(bound.direction === 'greater' ? {value: bound.value, inclusive: false} : null,
            bound.direction === 'less' ? {value: bound.value, inclusive: false} : null, []);
    } else return false;
    return sameSolutionSet(expected, supplied);
}
function validCardinality(value: unknown, set: StatementSolutionSet): boolean {
    return isRecord(value) && (set.kind === 'interval' ? value.kind === 'infinite' : value.kind === 'finite' && typeof value.count === 'number'
        && Number.isSafeInteger(value.count) && !Object.is(value.count, -0) && value.count === set.values.length);
}
function normal(statement: ExactEquation, variable: StatementVariable, side: 'left' | 'right') {
    const domain = statementDeclaration(variable);
    return normalizeAffineExpression({expressionId: side, domainId: domain.domainId, root: statement[side]}, domain).rootNormalForm;
}
export function validTransformations(value: unknown, statement: ExactEquation, variable: StatementVariable, root: AlgebraicScalar): boolean {
    if (!isDenseArray(value) || value.length === 0) return false;
    let previous = statement;
    for (const step of value) {
        if (!isRecord(step) || !isRecord(step.before) || !isRecord(step.after) || !sameStatementEvidence(step.before, previous)) return false;
        const before = step.before as ExactEquation, after = step.after as ExactEquation;
        syntax(before, variable); syntax(after, variable);
        if (before.operator !== 'equal' || after.operator !== 'equal') return false;
        const left = normal(before, variable, 'left'), right = normal(before, variable, 'right'), afterLeft = normal(after, variable, 'left'), afterRight = normal(after, variable, 'right');
        if (right.coefficients.length !== 0 || afterRight.coefficients.length !== 0) return false;
        if (step.kind === 'subtract-same-addend' && isCanonicalSignedRational(step.operand) && isCanonicalSignedRational(step.rightDifference)) {
            if (!equalAffineNormalForms(afterLeft, {...left, constant: subtractAffineScalars(left.constant, step.operand)})
                || !equalAffineScalars(step.rightDifference, subtractAffineScalars(right.constant, step.operand)) || !equalAffineScalars(afterRight.constant, step.rightDifference)) return false;
        } else if (step.kind === 'divide-by-nonzero-coefficient' && isCanonicalSignedRational(step.divisor) && step.divisor.numerator !== 0 && isCanonicalSignedRational(step.rightQuotient)) {
            const divided = {constant: divideAffineScalars(left.constant, step.divisor), coefficients: left.coefficients.map(row => ({symbolId: row.symbolId, coefficient: divideAffineScalars(row.coefficient, step.divisor as AlgebraicScalar)}))};
            if (!equalAffineNormalForms(afterLeft, divided) || !equalAffineScalars(step.rightQuotient, divideAffineScalars(right.constant, step.divisor)) || !equalAffineScalars(afterRight.constant, step.rightQuotient)) return false;
        } else return false;
        previous = after;
    }
    const left = ungroup(previous.left), right = ungroup(previous.right);
    return left.kind === 'variable' && left.symbolId === variable.symbolId && right.kind === 'number' && equalAffineScalars(right.value, root);
}
function validEquationWitness(value: unknown, input: Pick<AlgebraicEquationProblem, 'statement' | 'variable' | 'ambientDomain'>, form: ElementaryEquationForm): boolean {
    if (!isRecord(value)) return false;
    if (value.kind === 'zero-coefficient') return form.kind === 'multiplicative' && form.coefficient.numerator === 0 && sameStatementEvidence(value.coefficient, form.coefficient)
        && sameStatementEvidence(value.constant, form.total) && value.constantTruth === (form.total.numerator === 0) && value.classification === (form.total.numerator === 0 ? 'all-domain' : 'empty');
    if (value.kind === 'nonnegative-addend-exceeds-total') return form.kind === 'additive' && nonnegative(input.ambientDomain) && compareAffineScalars(form.addend, form.total) > 0
        && sameStatementEvidence(value.addend, form.addend) && sameStatementEvidence(value.total, form.total) && value.addendGreaterThanTotal === true;
    if (value.kind !== 'isolated-variable' || form.kind === 'multiplicative' && form.coefficient.numerator === 0) return false;
    const root = form.kind === 'additive' ? subtractAffineScalars(form.total, form.addend) : divideAffineScalars(form.total, form.coefficient);
    if (!isCanonicalSignedRational(value.algebraicValue) || !equalAffineScalars(value.algebraicValue, root) || !validTransformations(value.transformations, input.statement, input.variable, root)
        || value.admissible !== isStatementDomainMember(root, input.ambientDomain)) return false;
    return value.admissible ? isStatementAssignmentCheck(value.verification, input.statement, input.variable, input.ambientDomain)
        && equalAffineScalars(value.verification.binding.value, root) && value.verification.comparison.truth : value.verification === null;
}

export function solutionLineValues(domain: StatementAmbientDomain, boundary: AlgebraicScalar): AlgebraicScalar[] {
    const values = domain.kind === 'finite' ? [...domain.values] : [
        ...(domain.values.lower ? [domain.values.lower.value] : []), ...(domain.values.upper ? [domain.values.upper.value] : []),
        ...domain.values.excludedValues.filter(value => (!domain.values.lower || compareAffineScalars(value, domain.values.lower.value) >= 0)
            && (!domain.values.upper || compareAffineScalars(value, domain.values.upper.value) <= 0))];
    return values.filter((value, index) => !equalAffineScalars(value, boundary) && values.findIndex(other => equalAffineScalars(other, value)) === index);
}
function validLine(value: unknown, boundary: AlgebraicScalar, domain: StatementAmbientDomain): boolean {
    if (!isRecord(value) || !isSignedRationalAxis(value.axis) || !isSignedRationalLocation(value.boundary, value.axis)
        || !equalAffineScalars(value.boundary.value, boundary) || !isDenseArray(value.auxiliaryLocations)
        || !value.auxiliaryLocations.every(location => isSignedRationalLocation(location, value.axis as SignedRationalAxis))) return false;
    const locations = value.auxiliaryLocations;
    return solutionLineValues(domain, boundary).every(required => locations.some(location => equalAffineScalars((location as {value: AlgebraicScalar}).value, required)));
}
export function isAlgebraicEquationProblem(value: unknown): value is AlgebraicEquationProblem {
    try {
        if (!isRecord(value) || value.kind !== 'algebra-equations') return false;
        const data = value as AlgebraicEquationProblem, form = elementaryEquationForm(data.statement, data.variable);
        if (!sameStatementEvidence(data.form, form) || !validBase(data) || !isElementaryEquationContext(data.context, data.statement, form, data.ambientDomain)) return false;
        const math = solveElementaryEquation(form, data.ambientDomain);
        return validAmbient(data.ambientSolution, math.set, data.ambientDomain, undefined, form)
            && validCardinality(data.solutionCardinality, math.set) && validEquationWitness(data.solutionWitness, data, form);
    } catch { return false; }
}
export function isAlgebraicInequalityProblem(value: unknown): value is AlgebraicInequalityProblem {
    try {
        if (!isRecord(value) || value.kind !== 'algebra-inequalities') return false;
        const data = value as AlgebraicInequalityProblem, bound = strictInequalityBound(data.statement, data.variable);
        if (!sameStatementEvidence(data.bound, bound) || !validBase(data) || !isStrictThresholdContext(data.context, bound, data.ambientDomain)) return false;
        const set = solveStrictInequality(bound, data.ambientDomain);
        return validAmbient(data.ambientSolution, set, data.ambientDomain, bound)
            && validCardinality(data.solutionCardinality, set) && validLine(data.solutionLine, bound.value, data.ambientDomain);
    } catch { return false; }
}
