import type {FunctionPoint} from '../functions-and-bivariate-statistics.ts';
import type {FunctionChange, FunctionChangeCase, TransformationTrace, TransformedFunctionProblem} from '../transformed-function-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const isPoint = (p: unknown): p is FunctionPoint => isRecord(p) && finite(p.x) && finite(p.y);
const isForm = (f: unknown): f is FunctionChange => f === 'add-input' || f === 'add-output' || f === 'scale-input' || f === 'scale-output';
export function pointMap(form: FunctionChange, k: number): FunctionChangeCase['coordinateMap'] {
    return {xScale: form === 'scale-input' ? 1 / k : 1, xShift: form === 'add-input' ? -k : 0,
        yScale: form === 'scale-output' ? k : 1, yShift: form === 'add-output' ? k : 0};
}
function isTrace(t: unknown): t is TransformationTrace {
    if (!isRecord(t) || !isPoint(t.vertex) || !isDenseArray(t.points) || t.points.length < 3 || !t.points.every(isPoint)
        || !isDenseArray(t.domain) || t.domain.length !== 2 || !t.domain.every(finite)
        || !isDenseArray(t.closed) || t.closed.length !== 2 || !t.closed.every(v => typeof v === 'boolean')) return false;
    const {points, vertex} = t;
    return points[0]!.x === t.domain[0] && points.at(-1)!.x === t.domain[1]
        && points.every((p, i) => i === 0 || p.x > points[i - 1]!.x) && points.some(p => p.x === vertex.x && p.y === vertex.y);
}
const imageMatches = (a: FunctionPoint, b: FunctionPoint, m: FunctionChangeCase['coordinateMap']) =>
    b.x === m.xScale * a.x + m.xShift && b.y === m.yScale * a.y + m.yShift;

function isCase(v: unknown, source: TransformationTrace, form: FunctionChange, extent: number): v is FunctionChangeCase {
    if (!isRecord(v) || !finite(v.k) || !v.k || !isRecord(v.coordinateMap) || !isTrace(v.trace)) return false;
    const map = pointMap(form, v.k), {coordinateMap, trace} = v, flipped = map.xScale < 0;
    return Object.entries(map).every(([key, n]) => coordinateMap[key] === n)
        && imageMatches(source.vertex, trace.vertex, map) && source.points.length === trace.points.length
        && trace.closed[0] === source.closed[flipped ? 1 : 0] && trace.closed[1] === source.closed[flipped ? 0 : 1]
        && trace.points.every((p, i) => Math.abs(p.x) < extent && Math.abs(p.y) < extent
            && imageMatches(source.points[flipped ? source.points.length - 1 - i : i]!, p, map));
}
export function isTransformedFunctionProblem(v: unknown): v is TransformedFunctionProblem {
    if (!isRecord(v) || v.kind !== 'transformed-function-graphs' || (v.shape !== 'absolute' && v.shape !== 'quadratic')
        || !finite(v.coefficient) || !v.coefficient || !isForm(v.form) || !isTrace(v.source) || !isSafeInteger(v.extent)
        || v.extent < 2 || v.extent > 15 || !isDenseArray(v.investigation) || v.investigation.length !== 2) return false;
    const {shape, source, coefficient, form, extent} = v;
    return source.vertex.x !== 0 && source.vertex.y !== 0 && source.points.every(p =>
        Math.abs(p.x) < extent && Math.abs(p.y) < extent && p.y === source.vertex.y + coefficient
            * (shape === 'quadratic' ? (p.x - source.vertex.x) ** 2 : Math.abs(p.x - source.vertex.x)))
        && isCase(v.selected, source, form, extent) && v.investigation.every(c => isCase(c, source, form, extent))
        && v.investigation[0]!.k * v.investigation[1]!.k < 0;
}
