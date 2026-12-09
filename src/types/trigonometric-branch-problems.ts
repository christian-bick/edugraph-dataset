import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

export type TrigonometricFamily = 'sine' | 'cosine' | 'tangent';
export type TrigBranchPoint = {twelfthsOfPi: number; output: number};
export interface TrigonometricBranchProblem {
    family: TrigonometricFamily;
    /** Translate the principal interval by an integer multiple of the period. */
    shift: number;
    period: number;
    domain: {lower: number; upper: number; closed: boolean};
    image: 'unit-interval' | 'all-reals';
    monotonicity: 'increasing' | 'decreasing';
    pairs: readonly TrigBranchPoint[];
    preimage: TrigBranchPoint;
    collision: {first: number; second: number; output: number};
    /** Additional shift in twelfths of π of the proposed inverse from the correct branch. */
    candidateShift: number;
    curve: readonly FunctionPoint[];
}

const principalPairs: Record<TrigonometricFamily, readonly (readonly [number, number])[]> = {
    sine: [[-6, -1], [-2, -0.5], [0, 0], [2, 0.5], [6, 1]],
    cosine: [[0, 1], [4, 0.5], [6, 0], [8, -0.5], [12, -1]],
    tangent: [[-3, -1], [0, 0], [3, 1]]
};
export function trigBranch(family: TrigonometricFamily, periods: number, index: number, candidatePeriods: number): TrigonometricBranchProblem {
    const period = family === 'tangent' ? 12 : 24, shift = periods * period;
    const lower = shift + (family === 'cosine' ? 0 : -6), upper = lower + 12, closed = family !== 'tangent';
    const pairs = principalPairs[family].map(([x, output]) => ({twelfthsOfPi: x + shift, output}));
    const preimage = pairs[index]!;
    const f = family === 'cosine' ? Math.cos : family === 'sine' ? Math.sin : Math.tan;
    const start = lower + (closed ? 0 : 1), end = upper - (closed ? 0 : 1);
    const curve = Array.from({length: 65}, (_, i) => {const x = start + (end - start) * i / 64; return {x, y: f(x * Math.PI / 12)};});
    return {family, shift, period, domain: {lower, upper, closed}, image: closed ? 'unit-interval' : 'all-reals',
        monotonicity: family === 'cosine' ? 'decreasing' : 'increasing', pairs, preimage,
        collision: {first: preimage.twelfthsOfPi, second: preimage.twelfthsOfPi + period, output: preimage.output},
        candidateShift: candidatePeriods * period, curve};
}

export function isTrigonometricBranch(value: unknown): value is TrigonometricBranchProblem {
    if (!value || typeof value !== 'object') return false;
    const p = value as Partial<TrigonometricBranchProblem>;
    if (!p.family || !Object.hasOwn(principalPairs, p.family) || !p.period || !Number.isInteger(p.shift! / p.period)
        || !Number.isInteger(p.candidateShift! / p.period) || !Array.isArray(p.pairs) || !p.preimage) return false;
    const index = p.pairs.findIndex(point => point?.twelfthsOfPi === p.preimage!.twelfthsOfPi && point.output === p.preimage!.output);
    if (index < 0 || index >= principalPairs[p.family].length) return false;
    const expected = trigBranch(p.family, p.shift! / p.period, index, p.candidateShift! / p.period);
    return p.period === expected.period && p.domain?.lower === expected.domain.lower && p.domain.upper === expected.domain.upper
        && p.domain.closed === expected.domain.closed && p.image === expected.image && p.monotonicity === expected.monotonicity
        && p.collision?.first === expected.collision.first && p.collision.second === expected.collision.second && p.collision.output === expected.collision.output
        && p.pairs.length === expected.pairs.length && p.pairs.every((v, i) => v?.twelfthsOfPi === expected.pairs[i]!.twelfthsOfPi && v.output === expected.pairs[i]!.output)
        && Array.isArray(p.curve) && p.curve.length === expected.curve.length && p.curve.every((v, i) => v?.x === expected.curve[i]!.x && Math.abs(v.y - expected.curve[i]!.y) < 1e-8);
}
