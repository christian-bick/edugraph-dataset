import type {FunctionComparison, FunctionIntersectionRoot} from '../function-intersection-problems.ts';
import type {FunctionPoint} from '../functions-and-bivariate-statistics.ts';
import type {FunctionIntersectionProblem} from '../problems.ts';
import {isDenseArray, isRecord} from './values.ts';

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const isPoint = (p: unknown): p is FunctionPoint => isRecord(p) && finite(p.x) && finite(p.y);
const isRow = (r: unknown): r is FunctionComparison => isRecord(r) && finite(r.x) && (r.f === null || finite(r.f)) && finite(r.g);
const isCurve = (parts: unknown) => isDenseArray(parts) && parts.length > 0 && parts.every(segment =>
    isDenseArray(segment) && segment.length >= 2 && segment.every(isPoint) && segment.every((p, i) => i === 0 || p.x > segment[i - 1]!.x));
const families = ['linear', 'quadratic', 'touching-quadratic', 'absolute', 'rational', 'exponential', 'logarithmic'];

function isRoot(item: unknown): item is FunctionIntersectionRoot {
    if (!isRecord(item) || !isPoint(item.point) || item.roundedX !== item.point.x.toFixed(1)
        || (item.manner !== 'crossing' && item.manner !== 'touching') || !isDenseArray(item.refinements) || item.refinements.length !== 3) return false;
    const root = item.point.x;
    return item.refinements.every(bracket => {
        if (!isDenseArray(bracket) || bracket.length !== 2 || !bracket.every(isRow)) return false;
        const [l, r] = bracket;
        return l!.x <= root && root <= r!.x && l!.f !== null && r!.f !== null
            && (item.manner === 'touching' || (l!.f - l!.g) * (r!.f - r!.g) <= 0);
    });
}

export function isFunctionIntersectionProblem(data: unknown): data is FunctionIntersectionProblem {
    if (!isRecord(data) || data.kind !== 'function-intersections' || !families.includes(String(data.family))
        || !finite(data.horizontalShift) || !finite(data.verticalShift) || !finite(data.level) || data.precision !== 1
        || !Number.isSafeInteger(data.extent) || Number(data.extent) < 1 || Number(data.extent) > 15
        || !isRecord(data.domain) || !finite(data.domain.lower) || !finite(data.domain.upper)
        || data.domain.lower >= data.domain.upper || typeof data.domain.lowerOpen !== 'boolean'
        || !isDenseArray(data.domain.excluded) || !data.domain.excluded.every(finite)
        || !isRecord(data.curves) || !isCurve(data.curves.f) || !isCurve(data.curves.g) || !isDenseArray(data.table)
        || !data.table.length || !data.table.every(isRow) || !isDenseArray(data.roots) || !data.roots.length
        || !data.roots.every(isRoot)) return false;
    const {lower, upper, lowerOpen, excluded} = data.domain;
    return data.roots.every(({point}) => point.x <= upper && (lowerOpen ? point.x > lower : point.x >= lower)
        && !excluded.includes(point.x));
}
