import type {
    AffineRule, BivariateCategoricalDataProblem, BivariateFitEvidence, BivariateModelObservationProblem,
    BivariateResidualAssessmentProblem, FunctionCorrespondence, FunctionCorrespondencesProblem, FunctionGraphsProblem,
    FunctionPoint, FunctionSegment, PairedFunctionRelationsProblem, QualitativeBivariateMeasurementProblem, SignedAffineQuantityProblem
} from '../functions-and-bivariate-statistics.ts';
import {compareSignedRationals, isCanonicalSignedRational} from './signed-rational.ts';
import {signedAffineContexts} from '../functions-and-bivariate-statistics.ts';
import {validModelStudy} from '../bivariate-model-study.ts';
import {isFunctionGraphMembershipStudy, isSetCorrespondenceStudy} from './function-correspondence-studies.ts';
import {isDenseArray, isRecord, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isPoint = (value: unknown): value is FunctionPoint => isRecord(value) && isNumber(value.x) && isNumber(value.y);
const samePoint = (a: FunctionPoint, b: FunctionPoint) => a.x === b.x && a.y === b.y;
const direction = (slope: number): AffineRule['direction'] => slope === 0 ? 'constant' : slope < 0 ? 'decreasing' : 'increasing';

export function affineRule(slope: number, intercept: number, inputs: readonly number[]): AffineRule {
    return {slope, intercept, points: inputs.map(x => ({x, y: slope * x + intercept})), direction: direction(slope)};
}

function isAffineRule(value: unknown): value is AffineRule {
    if (!isRecord(value)) return false;
    const {slope, intercept, points} = value;
    return isNumber(slope) && isNumber(intercept) && value.direction === direction(slope)
        && isDenseArray(points) && points.length >= 2 && points.every(isPoint)
        && points.every(({x, y}, index) => y === slope * x + intercept && (index === 0 || x > points[index - 1]!.x));
}

function isCorrespondence(value: unknown): value is FunctionCorrespondence {
    if (!isRecord(value)) return false;
    const {inputs, pairs, missingInput, conflictingInput} = value;
    if (!isDenseArray(inputs) || inputs.length === 0 || !inputs.every(isSafeInteger)
        || new Set(inputs).size !== inputs.length || !isDenseArray(pairs) || !pairs.every(isPoint)
        || !pairs.every(point => inputs.includes(point.x))) return false;
    const missing = inputs.filter(input => !pairs.some(point => point.x === input));
    const conflicting = inputs.filter(input => new Set(pairs.filter(point => point.x === input).map(point => point.y)).size > 1);
    return missing.length <= 1 && conflicting.length <= 1
        && missingInput === (missing[0] ?? null) && conflictingInput === (conflicting[0] ?? null);
}

export function isFunctionCorrespondencesProblem(value: unknown): value is FunctionCorrespondencesProblem {
    if (!isRecord(value) || value.kind !== 'function-correspondences') return false;
    const {valid, alternatives, membership} = value;
    if (!isCorrespondence(valid) || valid.missingInput !== null || valid.conflictingInput !== null
        || !isDenseArray(alternatives) || alternatives.length !== 2 || !alternatives.every(isCorrespondence)
        || !isRecord(membership) || !isPoint(membership.present) || !isPoint(membership.absent)) return false;
    const {present, absent} = membership;
    return alternatives[0]!.missingInput !== null && alternatives[0]!.conflictingInput === null
        && alternatives[1]!.missingInput === null && alternatives[1]!.conflictingInput !== null
        && valid.pairs.some(point => samePoint(point, present)) && valid.inputs.includes(absent.x)
        && !valid.pairs.some(point => samePoint(point, absent))
        && (value.setStudy === undefined || isSetCorrespondenceStudy(value.setStudy))
        && (value.equationGraph === undefined || isFunctionGraphMembershipStudy(value.equationGraph, valid.pairs));
}

export function isPairedFunctionRelationsProblem(value: unknown): value is PairedFunctionRelationsProblem {
    if (!isRecord(value) || value.kind !== 'paired-function-relations') return false;
    const {first, second, interval, property} = value;
    if (!isAffineRule(first) || !isAffineRule(second) || !isDenseArray(interval)
        || interval.length !== 2 || !interval.every(isNumber) || interval[0]! >= interval[1]!
        || ![first, second].every(({points}) => points[0]!.x === interval[0] && points.at(-1)!.x === interval[1])) return false;
    return (property === 'rate' || property === 'monotonicity'
        || (property === 'unit-rate' && first.intercept === 0 && second.intercept === 0))
        && value.comparison === Math.sign(first.slope - second.slope);
}

function isSegment(value: unknown): value is FunctionSegment {
    if (!isRecord(value) || !isPoint(value.start) || !isPoint(value.end)) return false;
    const {start, end, control} = value;
    return start.x < end.x && value.direction === direction(end.y - start.y)
        && (value.form === 'straight' ? control === undefined
            : value.form === 'curved' && isPoint(control) && start.x < control.x && control.x < end.x
                && (control.y === start.y || control.y === end.y) && start.y !== end.y);
}

export function isFunctionGraphsProblem(value: unknown): value is FunctionGraphsProblem {
    if (!isRecord(value) || value.kind !== 'function-graphs' || !isRecord(value.relation)) return false;
    const {relation} = value;
    if (relation.kind === 'affine') return isAffineRule(relation.rule);
    if (relation.kind === 'quadratic') {
        const {points, factor, firstRate, secondRate} = relation;
        if (!isDenseArray(points) || points.length !== 3 || !points.every(isPoint) || !isNumber(factor) || factor <= 0) return false;
        const [a, b, c] = points;
        return points.every(({x, y}) => y === factor * x ** 2) && a!.x < b!.x && b!.x < c!.x
            && firstRate === (b!.y - a!.y) / (b!.x - a!.x) && secondRate === (c!.y - b!.y) / (c!.x - b!.x)
            && firstRate !== secondRate;
    }
    return relation.kind === 'piecewise' && isDenseArray(relation.segments) && relation.segments.length >= 2
        && relation.segments.every(isSegment)
        && relation.segments.every((segment, index, segments) => index === 0 || samePoint(segments[index - 1]!.end, segment.start));
}

const isQuantity = (value: unknown): boolean => isRecord(value)
    && isTrimmedNonemptyString(value.name) && isTrimmedNonemptyString(value.unit);

export function isSignedAffineQuantityProblem(value: unknown): value is SignedAffineQuantityProblem {
    if (!isRecord(value) || value.kind !== 'signed-affine-quantity') return false;
    const {input, output, relation, parameterWitness, source, application} = value;
    if (!isRecord(input) || !isQuantity(input) || !isRecord(output) || !isQuantity(output)
        || !isAffineRule(relation) || !isRecord(parameterWitness)) return false;
    const {first, second, inputDifference, outputDifference, initial} = parameterWitness;
    const validWitness = isPoint(first) && isPoint(second) && isPoint(initial) && first.x > 0 && second.x > first.x
        && initial.x === 0 && initial.y === relation.intercept && samePoint(relation.points[0]!, initial)
        && relation.points.some(point => samePoint(point, first)) && relation.points.some(point => samePoint(point, second))
        && inputDifference === second.x - first.x && outputDifference === second.y - first.y
        && outputDifference === relation.slope * inputDifference;
    if (!validWitness) return false;
    if (source === 'signed-model' || source === 'signed-parameters' || source === 'signed-equation') return application === undefined;
    if ((source !== 'signed-prediction' && source !== 'signed-inversion') || !isRecord(application)) return false;
    const {context, interval, point} = application;
    if (context !== 'temperature' && context !== 'elevation' && context !== 'position') return false;
    const quantities = signedAffineContexts[context];
    return input.name === quantities.input.name && input.unit === quantities.input.unit
        && output.name === quantities.output.name && output.unit === quantities.output.unit
        && isDenseArray(interval) && interval.length === 2 && interval[0] === 0 && isSafeInteger(interval[1])
        && interval[1] === relation.points.at(-1)!.x
        && isPoint(point) && point.x > 0 && point.x < interval[1]
        && relation.points.some(candidate => samePoint(candidate, point))
        && (source === 'signed-prediction' || relation.slope !== 0);
}

function pointSeries(value: unknown): value is FunctionPoint[] {
    return isDenseArray(value) && value.length >= 4 && value.every(isPoint);
}

function isAssociationCases(value: unknown): boolean {
    if (!isDenseArray(value) || value.length !== 3 || !value.every(isRecord)) return false;
    const [linear, curved, clustered] = value;
    if (!linear || !curved || !clustered || linear.kind !== 'positive-linear'
        || curved.kind !== 'decreasing-curved' || clustered.kind !== 'two-clusters') return false;
    if (!pointSeries(linear.points) || !isPoint(linear.outlier) || !isNumber(linear.slope) || linear.slope <= 0
        || !isNumber(linear.intercept) || !pointSeries(curved.points)
        || !pointSeries(clustered.points) || !pointSeries(clustered.first) || !pointSeries(clustered.second)) return false;
    const {slope, intercept, outlier} = linear;
    const ordinary = linear.points.filter(point => !samePoint(point, outlier));
    if (ordinary.length !== linear.points.length - 1
        || ordinary.some(({x, y}) => Math.abs(y - (slope * x + intercept)) > 1)
        || Math.abs(outlier.y - (slope * outlier.x + intercept)) < 8
        || outlier.x <= ordinary[0]!.x || outlier.x >= ordinary.at(-1)!.x) return false;
    const changes: number[] = [];
    for (const [index, first] of curved.points.slice(0, -1).entries()) {
        const second = curved.points[index + 1]!;
        if (second.x <= first.x || second.y >= first.y) return false;
        changes.push((second.y - first.y) / (second.x - first.x));
    }
    if (!changes.every((change, index) => index === 0 || change > changes[index - 1]!)) return false;
    const {first, second} = clustered;
    const joined = [...first, ...second];
    const sum = (points: readonly FunctionPoint[], term: (point: FunctionPoint) => number) =>
        points.reduce((total, point) => total + term(point), 0);
    const covarianceNumerator = joined.length * sum(joined, point => point.x * point.y)
        - sum(joined, point => point.x) * sum(joined, point => point.y);
    return clustered.points.length === joined.length
        && clustered.points.every((point, index) => samePoint(point, joined[index]!))
        && Math.max(...first.map(p => p.x)) + 2 < Math.min(...second.map(p => p.x))
        && first.length === second.length
        && first.every((p, index) => p.y === second[index]!.y)
        && new Set(first.map(point => point.y)).size >= 3 && covarianceNumerator === 0;
}

export function isQualitativeBivariateMeasurementProblem(value: unknown): value is QualitativeBivariateMeasurementProblem {
    return isRecord(value) && value.kind === 'bivariate-measurements' && value.profile === 'qualitative-association'
        && isQuantity(value.input) && isQuantity(value.output) && isAssociationCases(value.cases);
}

function isNumericalBivariateMeasurementProblem(value: unknown):
    value is BivariateModelObservationProblem | BivariateResidualAssessmentProblem {
    if (!isRecord(value) || value.kind !== 'bivariate-measurements') return false;
    const {input, output, observations, curvedComparison, model, residuals, prediction, profile} = value;
    if (!isQuantity(input) || !isQuantity(output)) return false;
    if (!['paired', 'linear-model', 'residuals', 'prediction', 'parameters', 'compare-families', 'fit-affine', 'fit-exponential', 'predict-exponential', 'correlation'].some(entry => entry === profile)
        || !isDenseArray(observations) || !observations.every(isPoint)
        || !isDenseArray(curvedComparison) || !curvedComparison.every(isPoint) || !isAffineRule(model)
        || !isDenseArray(residuals) || (profile === 'paired' ? observations.length < residuals.length : residuals.length !== observations.length)
        || residuals.length !== model.points.length || residuals.length !== curvedComparison.length
        || !isRecord(prediction) || !isNumber(prediction.input)) return false;
    const primaryObservations = observations.filter((point, index) => index === 0 || !samePoint(point, observations[index - 1]!));
    if (primaryObservations.length !== residuals.length) return false;
    const validResiduals = residuals.every((residual, index) => {
        const point = primaryObservations[index]!;
        const projected = model.points[index]!;
        return isRecord(residual) && isPoint(residual.point) && samePoint(point, residual.point)
            && projected.x === point.x && residual.predicted === projected.y && residual.difference === point.y - projected.y;
    });
    if (!validResiduals || !residuals.some(entry => isRecord(entry) && entry.difference !== 0)
        || prediction.output !== model.slope * prediction.input + model.intercept) return false;
    if (profile !== 'residuals') return true;
    const {fitEvidence} = value;
    const expected = summarizeBivariateFit(primaryObservations.map((point, index) => point.y - model.points[index]!.y));
    return isRecord(fitEvidence) && fitEvidence.above === expected.above && fitEvidence.below === expected.below
        && fitEvidence.largestGap === expected.largestGap;
}

export function isBivariateModelObservationProblem(value: unknown): value is BivariateModelObservationProblem {
    return isNumericalBivariateMeasurementProblem(value) && value.profile !== 'residuals' && validModelStudy(value);
}

export function isBivariateResidualAssessmentProblem(value: unknown): value is BivariateResidualAssessmentProblem {
    return isNumericalBivariateMeasurementProblem(value) && value.profile === 'residuals';
}

export function summarizeBivariateFit(differences: readonly number[]): BivariateFitEvidence {
    return {
        above: differences.filter(difference => difference > 0).length,
        below: differences.filter(difference => difference < 0).length,
        largestGap: Math.max(...differences.map(Math.abs))
    };
}

const isAxis = (value: unknown): boolean => isRecord(value) && isTrimmedNonemptyString(value.name)
    && isDenseArray(value.levels) && value.levels.length === 2 && value.levels.every(isTrimmedNonemptyString)
    && value.levels[0] !== value.levels[1];
const isIndex = (value: unknown): value is 0 | 1 => value === 0 || value === 1;
const equalCounts = (unknown: unknown, expected: readonly number[]): boolean => isDenseArray(unknown)
    && unknown.length === expected.length && unknown.every((entry, index) => entry === expected[index]);

export function isBivariateCategoricalDataProblem(value: unknown): value is BivariateCategoricalDataProblem {
    if (!isRecord(value) || value.kind !== 'bivariate-categorical-data') return false;
    const {row, column, subjects, counts, rowTotals, columnTotals, total, conditional, measure} = value;
    if ((measure !== 'counts' && measure !== 'relative' && measure !== 'conditional')
        || !isAxis(row) || !isAxis(column) || !isDenseArray(subjects) || subjects.length === 0
        || !isDenseArray(counts) || counts.length !== 2 || !isRecord(conditional)) return false;
    const observed = [[0, 0], [0, 0]] as [number[], number[]];
    for (const pair of subjects) {
        if (!isDenseArray(pair) || pair.length !== 2 || !isIndex(pair[0]) || !isIndex(pair[1])) return false;
        observed[pair[0]][pair[1]] = observed[pair[0]][pair[1]]! + 1;
    }
    const rows = observed.map(counts => counts[0]! + counts[1]!);
    const columns = [observed[0][0]! + observed[1][0]!, observed[0][1]! + observed[1][1]!];
    if (conditional.orientation !== 'row' && conditional.orientation !== 'column') return false;
    const numerators = conditional.orientation === 'row' ? [observed[0][0]!, observed[1][0]!] : observed[0];
    const denominators = conditional.orientation === 'row' ? rows : columns;
    const {proportions} = conditional;
    if (!isDenseArray(proportions) || proportions.length !== 2) return false;
    const [first, second] = proportions;
    return isCanonicalSignedRational(first) && isCanonicalSignedRational(second)
        && [first, second].every(({numerator, denominator}, index) =>
            BigInt(numerator) * BigInt(denominators[index]!) === BigInt(denominator) * BigInt(numerators[index]!))
        && total === subjects.length && rows.every(n => n > 0) && columns.every(n => n > 0)
        && counts.every((count, index) => equalCounts(count, observed[index]!))
        && equalCounts(rowTotals, rows) && equalCounts(columnTotals, columns)
        && equalCounts(conditional.numerators, numerators) && equalCounts(conditional.denominators, denominators)
        && conditional.differs === (compareSignedRationals(first, second) !== 0);
}
