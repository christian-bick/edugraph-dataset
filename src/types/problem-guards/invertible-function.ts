import type {FunctionPoint} from '../functions-and-bivariate-statistics.ts';
import type {FunctionHalfLine, InvertibleFunctionProblem} from '../invertible-function-problems.ts';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const sign = (value: unknown): value is -1 | 1 => value === 1 || value === -1;
const isPoint = (value: unknown): value is FunctionPoint => isRecord(value) && finite(value.x) && finite(value.y);
const isHalfLine = (value: unknown): value is FunctionHalfLine =>
    isRecord(value) && finite(value.edge) && sign(value.side) && typeof value.closed === 'boolean';

export function isInvertibleFunctionProblem(value: unknown): value is InvertibleFunctionProblem {
    if (!isRecord(value) || (value.family !== 'square' && value.family !== 'reciprocal-distance')
        || !finite(value.h) || !finite(value.k) || !finite(value.a) || !value.a
        || !isHalfLine(value.domain) || !isHalfLine(value.image) || !isPoint(value.preimage)
        || !Array.isArray(value.pairs) || value.pairs.length < 2 || !Array.isArray(value.curve) || value.curve.length < 2
        || !isRecord(value.collision) || !isRecord(value.candidate)) return false;
    const {h, k, a, domain, image, candidate, collision, preimage} = value;
    const closed = value.family === 'square';
    const evaluate = (x: number) => k + (closed ? a * (x - h) ** 2 : a / Math.abs(x - h));
    const onBranch = (point: unknown) => isPoint(point)
        && (closed ? (point.x - h) * domain.side >= 0 : (point.x - h) * domain.side > 0)
        && Math.abs(evaluate(point.x) - point.y) < 1e-8;
    if (domain.edge !== h || image.edge !== k || domain.closed !== closed || image.closed !== closed || image.side !== Math.sign(a)
        || value.monotonicity !== ((domain.side === image.side) === closed ? 'increasing' : 'decreasing')
        || !value.pairs.every(onBranch) || !value.curve.every(onBranch)
        || !value.pairs.some(point => point.x === preimage.x && point.y === preimage.y)
        || !finite(collision.left) || !finite(collision.right) || collision.left >= collision.right
        || evaluate(collision.left) !== collision.output || evaluate(collision.right) !== collision.output
        || !sign(candidate.side) || (candidate.multiplier !== 1 && candidate.multiplier !== 2)
        || !isHalfLine(candidate.image)) return false;
    const sameSide = candidate.side === domain.side;
    return candidate.image.side === candidate.side && candidate.image.edge === h && candidate.image.closed === closed
        && candidate.inverse === (sameSide && candidate.multiplier === 1)
        && candidate.inputScale === domain.side * candidate.side * candidate.multiplier
        && candidate.outputScale === (closed ? candidate.multiplier ** 2 : 1 / candidate.multiplier)
        && candidate.forwardCompositionDomain === (sameSide ? 'full-image' : closed ? 'edge-only' : 'empty');
}
