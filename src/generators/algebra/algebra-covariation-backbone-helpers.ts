import {GeneratorValidationError} from '../../lib/errors.ts';
import type {AffineQuantityContext, AlgebraCovariationBackbone, AlgebraicNotation, AlgebraicScalar,
    CovariationGraphGeometry, CovariationValueWitness, CovaryingInputQuantity, CovaryingOutputQuantity,
    ExactSymbolicExpressionNode as Node, RationalCoordinateAxes, RationalCoordinatePoint,
    StatementOccurrenceReplacement} from '../../types/problems.ts';
import {buildExactNumericCalculation} from '../arithmetic/exact-numeric-calculation-helpers.ts';
import {isCoordinateNotation, makeCoordinateNotation, makeCoordinatePoint} from '../coordinate/coordinate-helpers.ts';
import {addAffineScalars, multiplyAffineScalars, normalizeAffineExpression} from './algebra-affine-helpers.ts';
import type {CovariationCore} from '../../types/problem-guards/algebra-covariation-backbone.ts';
import {isAdmittedInput, substituteCovariationInput, checkCovaryingQuantities, checkCovariationAxes, covariationContextFacts,
    unboundedRationalDomain, inspectCovariationCore, covariationGraphWindow, ceilInput,
    floorInput} from '../../types/problem-guards/algebra-covariation-backbone.ts';
import {withAlgebraValidation} from './algebra-validation.ts';
import {isCanonicalSignedRational} from '../../types/problem-guards/signed-rational.ts';
import {equalAffineScalars, compareAffineScalars} from '../../types/problem-guards/algebra-affine.ts';
import {isRecord, isDenseArray} from '../../types/problem-guards/values.ts';

export type CovariationBackboneInput = Readonly<{
    input: CovaryingInputQuantity;
    output: CovaryingOutputQuantity;
    context: AffineQuantityContext;
    right: Node;
    tableInputs: readonly [Readonly<{input: AlgebraicScalar; inputNotation: AlgebraicNotation}>,
        Readonly<{input: AlgebraicScalar; inputNotation: AlgebraicNotation}>, ...Readonly<{input: AlgebraicScalar; inputNotation: AlgebraicNotation}>[]];
    axes: RationalCoordinateAxes;
}>;
const fail = (message: string): never => { throw new GeneratorValidationError('algebra-covariation', message); };
const require: (condition: unknown, message?: string) => asserts condition = (condition, message = 'Inconsistent exact covariation data.') => {
    if (!condition) fail(message);
};
const notation = (value: AlgebraicScalar) => makeCoordinateNotation(value, value.denominator === 1 ? 'integer' : 'fraction');
const policy = {domain: 'rational' as const, maximumAbsoluteValue: {numerator: Number.MAX_SAFE_INTEGER, denominator: 1},
    maximumNodes: Number.MAX_SAFE_INTEGER, maximumDepth: Number.MAX_SAFE_INTEGER, maximumExponent: 0};
function valueAt(core: CovariationCore, input: AlgebraicScalar, inputNotation = notation(input)): CovariationValueWitness {
    require(isCanonicalSignedRational(input) && isAdmittedInput(input, core.input) && isCoordinateNotation(input, inputNotation));
    const binding = {symbolId: core.input.symbolId, value: input, notation: inputNotation}, replacements: StatementOccurrenceReplacement[] = [];
    const expression = substituteCovariationInput(core.equation.right, binding, replacements), calculation = buildExactNumericCalculation(expression, policy);
    const scaledInput = multiplyAffineScalars(core.equation.slope, input), output = addAffineScalars(scaledInput, core.equation.intercept);
    require(equalAffineScalars(output, calculation.finalValue));
    return {input, inputNotation, scaledInput, scaledInputNotation: notation(scaledInput), output, outputNotation: notation(output),
        evaluation: {binding, replacements, calculation}};
}
function point(id: string, frame: RationalCoordinateAxes, value: CovariationValueWitness): RationalCoordinatePoint {
    const x = frame.x.ticks.findIndex(tick => equalAffineScalars(tick, value.input)), y = frame.y.ticks.findIndex(tick => equalAffineScalars(tick, value.output));
    require(x >= 0 && y >= 0, 'Each stored graph point or exact clipping endpoint must lie on the supplied ticks.');
    return makeCoordinatePoint(id, frame, x, y, {x: value.inputNotation, y: value.outputNotation});
}

/** Build one complete common law/table/graph model. Additional selected proofs live in the facade. */
export const buildAlgebraCovariationBackbone = withAlgebraValidation('algebra-covariation', (input: CovariationBackboneInput): AlgebraCovariationBackbone => {
    require(isRecord(input));
    const pair = checkCovaryingQuantities(input.input, input.output);
    checkCovariationAxes(input.axes); covariationContextFacts(pair.input, pair.output, input.context);
    const proofDomain = {domainId: 'covariation-formal-input', kind: 'independent-rational-variables' as const,
        symbols: [{symbolId: pair.input.symbolId, symbol: pair.input.symbol, domain: unboundedRationalDomain()}] as const};
    const rhsExpression = {expressionId: 'covariation-right', domainId: proofDomain.domainId, root: input.right};
    const normalization = normalizeAffineExpression(rhsExpression, proofDomain), form = normalization.rootNormalForm;
    require(form.coefficients.length === 1);
    const slope = form.coefficients[0]!.coefficient, intercept = form.constant;
    const equation = {inputSymbolId: pair.input.symbolId, outputSymbolId: pair.output.symbolId, right: input.right,
        slope, slopeNotation: notation(slope), intercept, interceptNotation: notation(intercept)};
    const core = inspectCovariationCore({...pair, context: input.context, equation, lawProof: {proofDomain, rhsExpression, normalization}});
    const atMinimumInput = valueAt(core, pair.input.domain.minimum), atMaximumInput = valueAt(core, pair.input.domain.maximum);
    require(compareAffineScalars(atMinimumInput.output, pair.output.domain.minimum) >= 0 && compareAffineScalars(atMaximumInput.output, pair.output.domain.maximum) <= 0,
        'The output universe must contain the entire affine image.');
    const window = covariationGraphWindow(core, input.axes);
    require(isDenseArray(input.tableInputs) && input.tableInputs.length >= 2);
    const table = input.tableInputs.map((row, index) => {
        require(isRecord(row));
        const value = valueAt(core, row.input, row.inputNotation);
        require(compareAffineScalars(value.input, window.minimumInput) >= 0 && compareAffineScalars(value.input, window.maximumInput) <= 0
            && (index === 0 || compareAffineScalars(input.tableInputs[index - 1]!.input, value.input) < 0));
        return {rowId: `row-${index + 1}`, value};
    }) as unknown as AlgebraCovariationBackbone['table'];
    const tablePoints = table.map(row => ({rowId: row.rowId, point: point(`point-${row.rowId}`, input.axes, row.value)})) as unknown as AlgebraCovariationBackbone['graph']['tablePoints'];
    let geometry: CovariationGraphGeometry;
    if (pair.input.domain.kind === 'real') {
        const first = valueAt(core, window.minimumInput), last = valueAt(core, window.maximumInput);
        geometry = {kind: 'continuous-affine-segment', first: {value: first, point: point('visible-first', input.axes, first)},
            last: {value: last, point: point('visible-last', input.axes, last)},
            firstBoundary: equalAffineScalars(window.minimumInput, pair.input.domain.minimum) ? 'domain-endpoint' : 'window-cut',
            lastBoundary: equalAffineScalars(window.maximumInput, pair.input.domain.maximum) ? 'domain-endpoint' : 'window-cut'};
    } else {
        const first = ceilInput(window.minimumInput), last = floorInput(window.maximumInput);
        const inputs = input.axes.x.ticks.filter(tick => tick.denominator === 1 && BigInt(tick.numerator) >= first && BigInt(tick.numerator) <= last);
        require(BigInt(inputs.length) === last - first + 1n && inputs.length > 0, 'Every visible integer input must have an exact supplied tick.');
        const visibleValues = inputs.map((value, index) => {
            const witness = valueAt(core, value);
            return {value: witness, point: point(`visible-${index + 1}`, input.axes, witness)};
        }) as unknown as Extract<CovariationGraphGeometry, {kind: 'discrete-points'}>['visibleValues'];
        geometry = {kind: 'discrete-points', visibleValues};
    }
    return {kind: 'algebra-covariation', ...core,
        domainImage: {atMinimumInput, atMaximumInput, imageKind: pair.input.domain.kind === 'real' ? 'real-interval-image' : 'discrete-endpoint-envelope'},
        table, graph: {axes: input.axes, horizontalQuantityId: pair.input.quantityId, verticalQuantityId: pair.output.quantityId, window, tablePoints, geometry}};
});
