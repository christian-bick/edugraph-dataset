import type {PlaneLine, PlanePoint, PlaneSystemTrial, PlanarLinearSystemProblem} from '../equations-and-slope.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

function isLine(value: unknown): value is PlaneLine {
    return isRecord(value) && Number.isSafeInteger(value.a) && Number.isSafeInteger(value.b) && Number.isSafeInteger(value.c);
}

function isPoint(value: unknown): value is PlanePoint {
    return isRecord(value) && isCanonicalSignedRational(value.x) && isCanonicalSignedRational(value.y);
}

function pointOnLine({a, b, c}: PlaneLine, {x, y}: PlanePoint): boolean {
    const xDenominator = BigInt(x.denominator), yDenominator = BigInt(y.denominator);
    return BigInt(a) * BigInt(x.numerator) * yDenominator + BigInt(b) * BigInt(y.numerator) * xDenominator
        === BigInt(c) * xDenominator * yDenominator;
}

function pairOf<T>(value: unknown, accept: (item: unknown) => item is T): value is [T, T] {
    return Array.isArray(value) && value.length === 2 && accept(value[0]) && accept(value[1]);
}

function isGeometry(value: unknown): boolean {
    return isRecord(value) && pairOf(value.endpoints, isPoint) && Array.isArray(value.definingPoints)
        && value.definingPoints.length === 2 && value.definingPoints.every(p => isRecord(p) && Number.isSafeInteger(p.x) && Number.isSafeInteger(p.y));
}

export function planarTrialAt(first: PlaneLine, second: PlaneLine, x: number): PlaneSystemTrial {
    const y = (first.c - first.a * x) / first.b;
    const secondLeft = second.a * x + second.b * y;
    return {x, y, secondLeft, matches: secondLeft === second.c};
}

export function isPlanarLinearSystemProblem(value: unknown): value is PlanarLinearSystemProblem {
    if (!isRecord(value) || value.kind !== 'planar-linear-systems'
        || !['correspondence', 'substitution', 'elimination', 'estimate', 'inspection', 'model', 'trials', 'method-comparison'].includes(String(value.profile))
        || !pairOf(value.lines, isLine) || !value.lines.every(line => line.a !== 0 || line.b !== 0)
        || !Number.isSafeInteger(value.extent) || (value.extent as number) < 1 || (value.extent as number) > 15
        || !Array.isArray(value.geometry) || value.geometry.length !== 2 || !value.geometry.every(isGeometry)
        || !isRecord(value.solution) || !isRecord(value.witness) || !isPoint(value.witness.point)
        || !pairOf(value.witness.leftValues, isCanonicalSignedRational)
        || !isRecord(value.elimination) || !Number.isSafeInteger(value.elimination.leftMultiplier)
        || !Number.isSafeInteger(value.elimination.rightMultiplier) || !isLine(value.elimination.remainder)) return false;
    if (value.profile === 'substitution' && (!isRecord(value.substitution) || value.substitution.eliminated !== 'y'
        || !isLine(value.substitution.expression) || !isLine(value.substitution.substituted))) return false;
    if (value.profile !== 'substitution' && value.substitution !== null) return false;
    const trialProfile = value.profile === 'trials' || value.profile === 'method-comparison';
    if (trialProfile) {
        const [first, second] = value.lines;
        const study = value.trialStudy;
        if (first.b !== 1 || first.a * second.b === second.a * first.b || !isRecord(study)
            || study.graphStep !== 1 || !isDenseArray(study.rows) || study.rows.length !== (value.profile === 'trials' ? 5 : 3)) return false;
        const rows = study.rows;
        if (!rows.every((row, index) => {
            if (!isRecord(row) || !isSafeInteger(row.x) || Math.abs(row.x) > 5) return false;
            const previous = rows[index - 1];
            if (index && (!isRecord(previous) || !isSafeInteger(previous.x) || row.x !== previous.x + 1)) return false;
            const trialRow = planarTrialAt(first, second, row.x);
            return row.y === trialRow.y && row.secondLeft === trialRow.secondLeft && row.matches === trialRow.matches;
        })) return false;
        const matchingRow = rows.find(row => isRecord(row) && row.matches === true);
        const point = value.solution.point;
        if (value.solution.kind !== 'one' || !isPoint(point) || !pointOnLine(first, point) || !pointOnLine(second, point)
            || value.profile === 'trials' && !matchingRow
            || isRecord(matchingRow) && (point.x.denominator !== 1 || point.y.denominator !== 1
                || matchingRow.x !== point.x.numerator || matchingRow.y !== point.y.numerator)) return false;
    } else if (value.trialStudy !== undefined) return false;
    if (value.solution.kind === 'one') {
        return isPoint(value.solution.point) && isRecord(value.solution.approximation)
            && typeof value.solution.approximation.x === 'string' && typeof value.solution.approximation.y === 'string';
    }
    return value.profile !== 'estimate' && (value.solution.kind === 'none' || value.solution.kind === 'all-on-line');
}
