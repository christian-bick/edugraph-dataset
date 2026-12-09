import type {CalculatorEvaluation} from './exponential-logarithm-problems.ts';
import type {TrigonometricFamily} from './trigonometric-branch-problems.ts';

/** Phase = piMultiple × π + sign × inverse(q), and time = phase / angular velocity. */
export type TrigModelRoot = {piMultiple: number; sign: -1 | 1; time: number};
export interface TrigonometricModelEquationProblem {
    kind: 'trigonometric-model-equation';
    family: TrigonometricFamily;
    period: number;
    amplitude: number;
    baseline: number;
    target: number;
    ratio: readonly [number, number];
    interval: readonly [number, number];
    roots: readonly TrigModelRoot[];
    outside: readonly [TrigModelRoot, TrigModelRoot];
    evaluatedIndex: number;
    calculator: CalculatorEvaluation;
}

export function trigModelEvidence(family: TrigonometricFamily, period: number, amplitude: number, baseline: number,
    ratio: readonly [number, number], evaluatedIndex: number, decimalPlaces: 1 | 2): TrigonometricModelEquationProblem {
    const [p, q] = ratio;
    const inverse = family === 'sine' ? Math.asin : family === 'cosine' ? Math.acos : Math.atan;
    const alpha = inverse(p / q), cycle = family === 'tangent' ? 1 : 2;
    const root = (piMultiple: number, sign: -1 | 1): TrigModelRoot =>
        ({piMultiple, sign, time: period * (piMultiple * Math.PI + sign * alpha) / (cycle * Math.PI)});
    const periodRoots = (n: number) => family === 'tangent' ? [root(n, 1)]
        : [root(2 * n, 1), root(2 * n + (family === 'sine' ? 1 : 2), -1)];
    const roots = [...periodRoots(0), ...periodRoots(1)], selected = roots[evaluatedIndex]!;
    const arc = family === 'sine' ? 'asin' : family === 'cosine' ? 'acos' : 'atan';
    const offset = selected.piMultiple === 0 ? '' : selected.piMultiple + '*pi' + (selected.sign === 1 ? '+' : '-');
    const entry = period + '*(' + offset + arc + '(' + p + '/' + q + '))/(' + cycle + '*pi)';
    return {kind: 'trigonometric-model-equation', family, period, amplitude, baseline, target: baseline + amplitude * p / q, ratio,
        interval: [0, 2 * period], roots, outside: [periodRoots(-1).at(-1)!, periodRoots(2)[0]!], evaluatedIndex,
        calculator: {entry, display: selected.time.toFixed(8), decimalPlaces, rounded: selected.time.toFixed(decimalPlaces), angleMode: 'radians'}};
}

export function isTrigonometricModel(value: unknown): value is TrigonometricModelEquationProblem {
    if (!value || typeof value !== 'object') return false;
    const d = value as Partial<TrigonometricModelEquationProblem>;
    if (d.kind !== 'trigonometric-model-equation' || !d.family || !['sine', 'cosine', 'tangent'].includes(d.family)
        || !d.period || !Number.isFinite(d.period) || d.period <= 0 || !d.amplitude || !Number.isFinite(d.amplitude) || d.amplitude <= 0
        || !Number.isFinite(d.baseline) || !Array.isArray(d.ratio) || d.ratio.length !== 2 || !d.ratio.every(Number.isSafeInteger)
        || d.ratio[0] <= 0 || d.ratio[1] <= d.ratio[0] || !Number.isInteger(d.evaluatedIndex)
        || d.evaluatedIndex! < 0 || d.evaluatedIndex! >= (d.family === 'tangent' ? 2 : 4)
        || !d.calculator || (d.calculator.decimalPlaces !== 1 && d.calculator.decimalPlaces !== 2)) return false;
    const actual = trigModelEvidence(d.family, d.period, d.amplitude, d.baseline!, d.ratio, d.evaluatedIndex!, d.calculator.decimalPlaces);
    const rootsMatch = (a: readonly TrigModelRoot[] | undefined, b: readonly TrigModelRoot[]) =>
        Array.isArray(a) && a.length === b.length && b.every((r, i) => a[i]?.piMultiple === r.piMultiple && a[i]?.sign === r.sign && Math.abs(a[i]!.time - r.time) < 1e-10);
    return d.target === actual.target && d.interval?.[0] === 0 && d.interval[1] === 2 * d.period && rootsMatch(d.roots, actual.roots)
        && rootsMatch(d.outside, actual.outside) && d.calculator.angleMode === 'radians' && d.calculator.entry === actual.calculator.entry
        && d.calculator.display === actual.calculator.display && d.calculator.rounded === actual.calculator.rounded;
}
