import type {
    AlgebraicScalar, ProportionalityClassificationProblem, ProportionClassificationEvidence, RationalCoordinatePoint
} from '../problems.ts';
import {compareAffineScalars, equalAffineScalars, multiplyAffineScalars} from './algebra-affine.ts';
import {isAlgebraCovariationProblem} from './algebra-covariation.ts';
import {isRationalCoordinateAxes, isRationalCoordinatePoint} from './coordinate.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isTrimmedNonemptyString} from './values.ts';

type RatioRow = {rowId: string; input: AlgebraicScalar; output: AlgebraicScalar};
type ClassificationKind = ProportionClassificationEvidence['kind'];

function checksAgree(evidence: unknown, rows: readonly RatioRow[], kind: ClassificationKind): boolean {
    if (!isRecord(evidence) || evidence.kind !== kind || !isDenseArray(evidence.ratioChecks)
        || evidence.ratioChecks.length !== 2) return false;
    const checks = evidence.ratioChecks.map(check => {
        if (!isRecord(check) || !isCanonicalSignedRational(check.ratio)) return null;
        const row = rows.find(row => row.rowId === check.rowId);
        if (!row || row.input.numerator <= 0 ||
            !equalAffineScalars(multiplyAffineScalars(row.input, check.ratio), row.output)) return null;
        return {rowId: row.rowId, ratio: check.ratio};
    });
    const [first, second] = checks;
    return !!first && !!second && first.rowId !== second.rowId
        && equalAffineScalars(first.ratio, second.ratio) === (kind === 'constant-ratio');
}

function samePosition(first: RationalCoordinatePoint, second: RationalCoordinatePoint): boolean {
    return equalAffineScalars(first.x.value, second.x.value) && equalAffineScalars(first.y.value, second.y.value);
}

function isPowerCandidate(data: Record<string, unknown>): boolean {
    const {axes, coefficient, table, curve, exponent} = data;
    if ((exponent !== 1 && exponent !== 2) || !isRationalCoordinateAxes(axes) || !isCanonicalSignedRational(coefficient)
        || coefficient.numerator <= 0 || !isDenseArray(table) || table.length !== 3 || !isRecord(curve)) return false;
    const {start, control, end} = curve;
    if (!isRationalCoordinatePoint(start, axes) || !isRationalCoordinatePoint(control, axes)
        || !isRationalCoordinatePoint(end, axes) || start.x.value.numerator !== 0 || start.y.value.numerator !== 0
        || end.x.value.numerator <= 0
        || !equalAffineScalars(multiplyAffineScalars(control.x.value, {numerator: 2, denominator: 1}), end.x.value)) return false;
    if (exponent === 1 ? !equalAffineScalars(multiplyAffineScalars(control.y.value, {numerator: 2, denominator: 1}), end.y.value)
        : control.y.value.numerator !== 0) return false;

    const rows: RatioRow[] = [];
    for (const [index, row] of table.entries()) {
        if (!isRecord(row) || !isTrimmedNonemptyString(row.rowId) || !isRationalCoordinatePoint(row.point, axes)
            || rows.some(previous => previous.rowId === row.rowId)) return false;
        const input = row.point.x.value, output = row.point.y.value;
        const previous = rows.at(-1);
        if ((index === 0 && !samePosition(start, row.point))
            || (index === table.length - 1 && !samePosition(end, row.point))
            || (previous && compareAffineScalars(input, previous.input) <= 0)
            || !equalAffineScalars(multiplyAffineScalars(coefficient, exponent === 1 ? input : multiplyAffineScalars(input, input)), output)) {
            return false;
        }
        rows.push({rowId: row.rowId, input, output});
    }
    return checksAgree(data.proportionClassification, rows, exponent === 1 ? 'constant-ratio' : 'different-ratios');
}

/** Validate the displayed relationship and the two exact quotients before rendering. */
export function isProportionalityClassificationProblem(data: unknown):
    data is ProportionalityClassificationProblem & {proportionClassification: ProportionClassificationEvidence} {
    if (!isRecord(data)) return false;
    try {
        if (data.kind === 'proportionality-candidate') return isPowerCandidate(data);
        if (!isAlgebraCovariationProblem(data) || data.graph.geometry.kind !== 'continuous-affine-segment'
            || data.graph.window.minimumInput.numerator !== 0) return false;
        const kind = data.equation.intercept.numerator === 0 ? 'constant-ratio' : 'different-ratios';
        const rows = data.table.map(({rowId, value}) => ({rowId, input: value.input, output: value.output}));
        return checksAgree(data.proportionClassification, rows, kind);
    } catch {return false;}
}
