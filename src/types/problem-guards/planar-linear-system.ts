import type {PlaneLine, PlanePoint, PlanarLinearSystemProblem} from '../equations-and-slope.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

function isLine(value: unknown): value is PlaneLine {
    return isRecord(value) && Number.isSafeInteger(value.a) && Number.isSafeInteger(value.b) && Number.isSafeInteger(value.c);
}

function isPoint(value: unknown): value is PlanePoint {
    return isRecord(value) && isCanonicalSignedRational(value.x) && isCanonicalSignedRational(value.y);
}

function pairOf<T>(value: unknown, accept: (item: unknown) => item is T): value is [T, T] {
    return Array.isArray(value) && value.length === 2 && accept(value[0]) && accept(value[1]);
}

function isGeometry(value: unknown): boolean {
    return isRecord(value) && pairOf(value.endpoints, isPoint) && Array.isArray(value.definingPoints)
        && value.definingPoints.length === 2 && value.definingPoints.every(p => isRecord(p) && Number.isSafeInteger(p.x) && Number.isSafeInteger(p.y));
}

export function isPlanarLinearSystemProblem(value: unknown): value is PlanarLinearSystemProblem {
    if (!isRecord(value) || value.kind !== 'planar-linear-systems'
        || !['correspondence', 'substitution', 'elimination', 'estimate', 'inspection', 'model'].includes(String(value.profile))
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
    if (value.solution.kind === 'one') {
        return isPoint(value.solution.point) && isRecord(value.solution.approximation)
            && typeof value.solution.approximation.x === 'string' && typeof value.solution.approximation.y === 'string';
    }
    return value.profile !== 'estimate' && (value.solution.kind === 'none' || value.solution.kind === 'all-on-line');
}
