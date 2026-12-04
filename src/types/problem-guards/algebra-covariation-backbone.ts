import {AlgebraEvidenceError} from './algebra-evidence-error.ts';
import type {AlgebraCovariationBackbone, AlgebraicNotation, AlgebraicScalar, AlgebraicUnit, CovariationValueWitness,
    CovaryingInputQuantity, CovaryingOutputQuantity, ExactNumericalExpressionNode, ExactSymbolicExpressionNode as Node,
    RationalCoordinateAxes, RationalCoordinatePoint, StatementBinding, StatementOccurrenceReplacement} from '../problems.ts';
import {isExactNumericCalculation} from './exact-numeric-calculation.ts';
import {isCoordinateNotation, isRationalCoordinateAxes, isRationalCoordinatePoint} from './coordinate.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {addAffineScalars, affineScalar, compareAffineScalars, equalAffineScalars, isAffineNormalizationProof,
    isCommonAffineDomain, multiplyAffineScalars} from './algebra-affine.ts';
import {isAlgebraicUnitRelation} from './algebra-context.ts';
import {algebraicChildren, inspectAlgebraicExpression, isAlgebraicDeclarations, sameAlgebraicSyntax} from './algebra-syntax.ts';
import {isRecord, isTrimmedNonemptyString, isDenseArray} from './values.ts';

export type CovariationCore = Pick<AlgebraCovariationBackbone, 'input' | 'output' | 'context' | 'equation' | 'lawProof'>;
const fail = (message: string): never => { throw new AlgebraEvidenceError('algebra-covariation', message); };
const require: (condition: unknown, message?: string) => asserts condition = (condition, message = 'Inconsistent exact covariation data.') => {
    if (!condition) fail(message);
};
const zero: AlgebraicScalar = {numerator: 0, denominator: 1};
export const unboundedRationalDomain = () => ({kind: 'rational' as const, lower: null, upper: null, excludedValues: []});

function validDomain(value: unknown, kind: 'real' | 'integer'): boolean {
    return isRecord(value) && value.kind === kind && isCanonicalSignedRational(value.minimum) && isCanonicalSignedRational(value.maximum) && value.minimum.numerator >= 0
        && compareAffineScalars(value.minimum, value.maximum) < 0 && (kind === 'real' || value.minimum.denominator === 1 && value.maximum.denominator === 1);
}
export function checkCovaryingQuantities(first: unknown, second: unknown): {input: CovaryingInputQuantity; output: CovaryingOutputQuantity} {
    require(isRecord(first) && isRecord(second) && isTrimmedNonemptyString(first.quantityId) && isTrimmedNonemptyString(second.quantityId) && first.quantityId !== second.quantityId);
    const declarations = [first, second].map(value => ({symbolId: value.symbolId, symbol: value.symbol, domain: unboundedRationalDomain()}));
    require(isAlgebraicDeclarations(declarations));
    require(['elapsed-time', 'rental-duration', 'production-time', 'item-count'].includes(first.meaning as string)
        && ['distance-traveled', 'rental-cost', 'total-cost', 'total-length'].includes(second.meaning as string)
        && validDomain(first.domain, first.meaning === 'item-count' ? 'integer' : 'real') && validDomain(second.domain, 'real'));
    return {input: first as CovaryingInputQuantity, output: second as CovaryingOutputQuantity};
}
const dimensionKeys = ['currency', 'time', 'count', 'length'] as const;
function pure(unit: AlgebraicUnit, subject: AlgebraicUnit['subject'], axis: typeof dimensionKeys[number]): boolean {
    return isRecord(unit) && unit.subject === subject && isRecord(unit.dimensions)
        && dimensionKeys.every(key => unit.dimensions[key] === (key === axis ? 1 : 0));
}
export function covariationContextFacts(input: CovaryingInputQuantity, output: CovaryingOutputQuantity, value: unknown) {
    require(isRecord(value));
    let rate: unknown, rateNotation: unknown, initial: unknown, initialNotation: unknown;
    if (value.kind === 'constant-speed') {
        require(input.meaning === 'elapsed-time' && output.meaning === 'distance-traveled'
            && value.timeQuantityId === input.quantityId && value.distanceQuantityId === output.quantityId);
        rate = value.speed; rateNotation = value.speedNotation; initial = zero; initialNotation = {kind: 'integer', numeral: '0'};
    } else if (value.kind === 'rental-charge') {
        require(input.meaning === 'rental-duration' && output.meaning === 'rental-cost'
            && value.durationQuantityId === input.quantityId && value.costQuantityId === output.quantityId);
        rate = value.hourlyCharge; rateNotation = value.hourlyChargeNotation; initial = value.initialCharge; initialNotation = value.initialChargeNotation;
    } else if (value.kind === 'item-purchase') {
        require(input.meaning === 'item-count' && output.meaning === 'total-cost'
            && value.countQuantityId === input.quantityId && value.costQuantityId === output.quantityId);
        rate = value.itemPrice; rateNotation = value.itemPriceNotation; initial = value.fixedCharge; initialNotation = value.fixedChargeNotation;
    } else {
        require(value.kind === 'constant-production' && input.meaning === 'production-time' && output.meaning === 'total-length'
            && value.timeQuantityId === input.quantityId && value.lengthQuantityId === output.quantityId);
        rate = value.lengthPerTime; rateNotation = value.lengthPerTimeNotation; initial = value.initialLength; initialNotation = value.initialLengthNotation;
    }
    require(isCanonicalSignedRational(rate) && rate.numerator > 0 && isCoordinateNotation(rate, rateNotation)
        && isCanonicalSignedRational(initial) && initial.numerator >= 0 && isCoordinateNotation(initial, initialNotation));
    require(pure(input.unit, input.meaning === 'item-count' ? 'item' : 'time', input.meaning === 'item-count' ? 'count' : 'time')
        && pure(output.unit, output.meaning === 'rental-cost' || output.meaning === 'total-cost' ? 'money' : 'length',
            output.meaning === 'rental-cost' || output.meaning === 'total-cost' ? 'currency' : 'length')
        && isRecord(value.rateUnit) && value.rateUnit.subject === output.unit.subject
        && isAlgebraicUnitRelation(value.rateUnit, input.unit, output.unit, 'multiplication')
        && isAlgebraicUnitRelation(value.initialUnit, output.unit, output.unit, 'addition'));
    return {rate, initial};
}
export function checkCovariationAxes(value: unknown): asserts value is RationalCoordinateAxes {
    require(isRecord(value));
    for (const axis of [value.x, value.y]) require(isRecord(axis) && isDenseArray(axis.ticks) && isDenseArray(axis.tickNotations));
    require(isRationalCoordinateAxes(value), 'Coherent complete exact axes are required.');
}
function sameTree(first: Node, second: Node): boolean {
    return first.id === second.id && sameAlgebraicSyntax(first, second)
        && algebraicChildren(first).every((child, index) => sameTree(child, algebraicChildren(second)[index]!));
}
export function inspectCovariationCore(value: unknown): CovariationCore {
    require(isRecord(value));
    const pair = checkCovaryingQuantities(value.input, value.output), facts = covariationContextFacts(pair.input, pair.output, value.context);
    require(isRecord(value.equation) && isRecord(value.lawProof));
    const equation = value.equation, law = value.lawProof;
    require(equation.inputSymbolId === pair.input.symbolId && equation.outputSymbolId === pair.output.symbolId
        && isCanonicalSignedRational(equation.slope) && equation.slope.numerator > 0 && isCoordinateNotation(equation.slope, equation.slopeNotation)
        && isCanonicalSignedRational(equation.intercept) && equation.intercept.numerator >= 0 && isCoordinateNotation(equation.intercept, equation.interceptNotation)
        && equalAffineScalars(equation.slope, facts.rate) && equalAffineScalars(equation.intercept, facts.initial));
    require(isCommonAffineDomain(law.proofDomain) && law.proofDomain.symbols.length === 1
        && law.proofDomain.symbols[0].symbolId === pair.input.symbolId && law.proofDomain.symbols[0].symbol === pair.input.symbol);
    const original = inspectAlgebraicExpression(equation.right, law.proofDomain.symbols);
    require(original.some(node => node.kind === 'variable') && isRecord(law.rhsExpression)
        && isAffineNormalizationProof(law.normalization, law.rhsExpression as CovariationCore['lawProof']['rhsExpression'], law.proofDomain));
    const proof = law.normalization;
    require(sameTree(equation.right as Node, (law.rhsExpression as CovariationCore['lawProof']['rhsExpression']).root)
        && equalAffineScalars(proof.rootNormalForm.constant, equation.intercept) && proof.rootNormalForm.coefficients.length === 1
        && proof.rootNormalForm.coefficients[0]!.symbolId === pair.input.symbolId
        && equalAffineScalars(proof.rootNormalForm.coefficients[0]!.coefficient, equation.slope));
    return value as unknown as CovariationCore;
}
export const isAdmittedInput = (value: AlgebraicScalar, input: CovaryingInputQuantity): boolean => compareAffineScalars(value, input.domain.minimum) >= 0
    && compareAffineScalars(value, input.domain.maximum) <= 0 && (input.domain.kind === 'real' || value.denominator === 1);
export function substituteCovariationInput(node: Node, binding: StatementBinding, replacements: StatementOccurrenceReplacement[]): ExactNumericalExpressionNode {
    if (node.kind === 'number') return node;
    if (node.kind === 'variable') {
        replacements.push({occurrenceNodeId: node.id, symbolId: binding.symbolId, value: binding.value, notation: binding.notation});
        return {id: node.id, kind: 'number', value: binding.value, notation: binding.notation};
    }
    if (node.kind === 'binary') return {...node, left: substituteCovariationInput(node.left, binding, replacements), right: substituteCovariationInput(node.right, binding, replacements)};
    if (node.kind === 'group') return {...node, expression: substituteCovariationInput(node.expression, binding, replacements)};
    if (node.kind === 'negation') return {...node, operand: substituteCovariationInput(node.operand, binding, replacements)};
    return fail('The affine grammar has no power nodes.');
}
const sameNotation = (first: AlgebraicNotation, second: unknown): boolean => isRecord(second) && Object.keys(first).length === Object.keys(second).length
    && Object.entries(first).every(([field, value]) => second[field] === value);
function validValue(value: unknown, core: CovariationCore): value is CovariationValueWitness {
    if (!isRecord(value) || !isCanonicalSignedRational(value.input) || !isAdmittedInput(value.input, core.input) || !isCoordinateNotation(value.input, value.inputNotation)
        || !isCanonicalSignedRational(value.scaledInput) || !isCoordinateNotation(value.scaledInput, value.scaledInputNotation)
        || !isCanonicalSignedRational(value.output) || !isCoordinateNotation(value.output, value.outputNotation)
        || !equalAffineScalars(value.scaledInput, multiplyAffineScalars(core.equation.slope, value.input))
        || !equalAffineScalars(value.output, addAffineScalars(value.scaledInput, core.equation.intercept)) || !isRecord(value.evaluation)) return false;
    const evaluation = value.evaluation;
    if (!isRecord(evaluation.binding) || evaluation.binding.symbolId !== core.input.symbolId || !isCanonicalSignedRational(evaluation.binding.value)
        || !equalAffineScalars(evaluation.binding.value, value.input) || !sameNotation(value.inputNotation, evaluation.binding.notation)
        || !isExactNumericCalculation(evaluation.calculation)) return false;
    const expected: StatementOccurrenceReplacement[] = [], original = substituteCovariationInput(core.equation.right, evaluation.binding as StatementBinding, expected);
    if (!sameTree(original, evaluation.calculation.expression) || !equalAffineScalars(evaluation.calculation.finalValue, value.output)
        || !Array.isArray(evaluation.replacements) || evaluation.replacements.length !== expected.length || !isDenseArray(evaluation.replacements)) return false;
    const needed = new Map(expected.map(row => [row.occurrenceNodeId, row]));
    for (const row of evaluation.replacements) {
        if (!isRecord(row) || typeof row.occurrenceNodeId !== 'string') return false;
        const reference = needed.get(row.occurrenceNodeId);
        if (!reference || row.symbolId !== reference.symbolId || !isCanonicalSignedRational(row.value) || !equalAffineScalars(row.value, reference.value) || !sameNotation(reference.notation, row.notation)) return false;
        needed.delete(row.occurrenceNodeId);
    }
    return true;
}

type Bound = {n: bigint; d: bigint};
const bound = (value: AlgebraicScalar): Bound => ({n: BigInt(value.numerator), d: BigInt(value.denominator)});
const boundCompare = (a: Bound, b: Bound): bigint => a.n * b.d - b.n * a.d;
/** Compare hidden clipping bounds in BigInt before reducing ONLY the chosen finite endpoints. */
export function covariationGraphWindow(core: CovariationCore, frame: RationalCoordinateAxes) {
    const preimage = (y: AlgebraicScalar): Bound => {
        const a = bound(y), b = bound(core.equation.intercept), m = bound(core.equation.slope);
        return {n: (a.n * b.d - b.n * a.d) * m.d, d: a.d * b.d * m.n};
    };
    const minimum = [bound(core.input.domain.minimum), bound(frame.x.minimum), preimage(frame.y.minimum)]
        .reduce((a, b) => boundCompare(a, b) >= 0n ? a : b);
    const maximum = [bound(core.input.domain.maximum), bound(frame.x.maximum), preimage(frame.y.maximum)]
        .reduce((a, b) => boundCompare(a, b) <= 0n ? a : b);
    require(boundCompare(minimum, maximum) < 0n, 'A nontrivial visible graph interval is required.');
    return {minimumInput: affineScalar(minimum.n, minimum.d), maximumInput: affineScalar(maximum.n, maximum.d)};
}
export const floorInput = (value: AlgebraicScalar): bigint => BigInt(value.numerator) / BigInt(value.denominator);
export const ceilInput = (value: AlgebraicScalar): bigint => (BigInt(value.numerator) + BigInt(value.denominator) - 1n) / BigInt(value.denominator);

/** Complete common coherence, independent of any optional selectedRelations extension. */
export function isAlgebraCovariationBackbone(value: unknown): value is AlgebraCovariationBackbone {
    try {
        require(isRecord(value) && value.kind === 'algebra-covariation');
        const core = inspectCovariationCore(value);
        require(isRecord(value.domainImage));
        const image = value.domainImage, minimum = image.atMinimumInput, maximum = image.atMaximumInput;
        require(validValue(minimum, core) && validValue(maximum, core));
        require(equalAffineScalars(minimum.input, core.input.domain.minimum) && equalAffineScalars(maximum.input, core.input.domain.maximum)
            && compareAffineScalars(minimum.output, core.output.domain.minimum) >= 0 && compareAffineScalars(maximum.output, core.output.domain.maximum) <= 0
            && image.imageKind === (core.input.domain.kind === 'real' ? 'real-interval-image' : 'discrete-endpoint-envelope'));
        require(isDenseArray(value.table) && value.table.length >= 2 && isRecord(value.graph));
        const graph = value.graph;
        checkCovariationAxes(graph.axes);
        const frame = graph.axes, window = covariationGraphWindow(core, frame);
        require(graph.horizontalQuantityId === core.input.quantityId && graph.verticalQuantityId === core.output.quantityId
            && isRecord(graph.window) && isCanonicalSignedRational(graph.window.minimumInput) && isCanonicalSignedRational(graph.window.maximumInput)
            && equalAffineScalars(graph.window.minimumInput, window.minimumInput) && equalAffineScalars(graph.window.maximumInput, window.maximumInput));
        const rows = new Map<string, CovariationValueWitness>();
        let previous: AlgebraicScalar | undefined;
        for (const row of value.table) {
            require(isRecord(row) && isTrimmedNonemptyString(row.rowId) && !rows.has(row.rowId) && validValue(row.value, core)
                && compareAffineScalars(row.value.input, window.minimumInput) >= 0 && compareAffineScalars(row.value.input, window.maximumInput) <= 0
                && (previous === undefined || compareAffineScalars(previous, row.value.input) < 0));
            rows.set(row.rowId, row.value); previous = row.value.input;
        }
        const pointIds = new Map<string, RationalCoordinatePoint>();
        const validPoint = (candidate: unknown, witness: CovariationValueWitness): boolean => {
            if (!isRationalCoordinatePoint(candidate, frame) || !equalAffineScalars(candidate.x.value, witness.input) || !equalAffineScalars(candidate.y.value, witness.output)
                || !sameNotation(witness.inputNotation, candidate.x.notation) || !sameNotation(witness.outputNotation, candidate.y.notation)) return false;
            const saved = pointIds.get(candidate.id);
            if (saved && (!equalAffineScalars(saved.x.value, candidate.x.value) || !equalAffineScalars(saved.y.value, candidate.y.value))) return false;
            pointIds.set(candidate.id, candidate); return true;
        };
        require(Array.isArray(graph.tablePoints) && graph.tablePoints.length === rows.size && isDenseArray(graph.tablePoints));
        for (const link of graph.tablePoints) {
            require(isRecord(link) && typeof link.rowId === 'string');
            const witness = rows.get(link.rowId);
            require(witness && validPoint(link.point, witness)); rows.delete(link.rowId);
        }
        require(isRecord(graph.geometry));
        const geometry = graph.geometry;
        const located = (candidate: unknown): candidate is {value: CovariationValueWitness; point: RationalCoordinatePoint} =>
            isRecord(candidate) && validValue(candidate.value, core) && validPoint(candidate.point, candidate.value);
        if (core.input.domain.kind === 'real') {
            return geometry.kind === 'continuous-affine-segment' && located(geometry.first) && located(geometry.last)
                && equalAffineScalars(geometry.first.value.input, window.minimumInput) && equalAffineScalars(geometry.last.value.input, window.maximumInput)
                && geometry.firstBoundary === (equalAffineScalars(window.minimumInput, core.input.domain.minimum) ? 'domain-endpoint' : 'window-cut')
                && geometry.lastBoundary === (equalAffineScalars(window.maximumInput, core.input.domain.maximum) ? 'domain-endpoint' : 'window-cut');
        }
        const first = ceilInput(window.minimumInput), last = floorInput(window.maximumInput);
        if (geometry.kind !== 'discrete-points' || !Array.isArray(geometry.visibleValues)
            || BigInt(geometry.visibleValues.length) !== last - first + 1n || !isDenseArray(geometry.visibleValues)) return false;
        return geometry.visibleValues.every((candidate, index) => located(candidate)
            && candidate.value.input.denominator === 1 && BigInt(candidate.value.input.numerator) === first + BigInt(index));
    } catch { return false; }
}
