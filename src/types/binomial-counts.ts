import {rationalDivisor} from './problem-guards/signed-rational.ts';

export type BernoulliCountParameters = Readonly<{
    trials: number;
    probability: readonly [numerator: number, denominator: number];
}>;

export type BinomialComparison = Readonly<{failure: 'fixed-count' | 'independence'}> |
    Readonly<{failure: 'constant-probability'; nextProbability: BernoulliCountParameters['probability']}>;

export type BinomialCountProblem = Readonly<{kind: 'binomial-counts'; model: BernoulliCountParameters}> & (
    | Readonly<{relation: 'model'; comparison: BinomialComparison}>
    | Readonly<{relation: 'mass' | 'cumulative'; count: number}>
    | Readonly<{relation: 'moments'; observed: number}>
    | Readonly<{relation: 'normal'; skewedModel: BernoulliCountParameters; minimumExpected: 5}>
);

export type ExactCountProbability = readonly [numerator: bigint, denominator: bigint];

export function countCombinations(n: number, k: number): bigint {
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(k) || n < 0 || k < 0 || k > n) return 0n;
    const steps = Math.min(k, n - k);
    let count = 1n;
    for (let i = 1; i <= steps; i++) count = count * BigInt(n - steps + i) / BigInt(i);
    return count;
}

export function exactBinomialMass({trials, probability: [a, b]}: BernoulliCountParameters, count: number): ExactCountProbability {
    const denominator = BigInt(b) ** BigInt(trials);
    if (!Number.isSafeInteger(count) || count < 0 || count > trials) return [0n, denominator];
    const numerator = countCombinations(trials, count) * BigInt(a) ** BigInt(count) * BigInt(b - a) ** BigInt(trials - count);
    return [numerator, denominator];
}

export function exactBinomialDistribution(model: BernoulliCountParameters): readonly ExactCountProbability[] {
    return Array.from({length: model.trials + 1}, (_, count) => exactBinomialMass(model, count));
}

export function exactBinomialCumulative(model: BernoulliCountParameters, count: number): ExactCountProbability {
    const denominator = BigInt(model.probability[1]) ** BigInt(model.trials);
    const numerator = exactBinomialDistribution(model).slice(0, Math.max(0, count + 1)).reduce((sum, mass) => sum + mass[0], 0n);
    return [numerator, denominator];
}

export function reduceCountProbability([numerator, denominator]: ExactCountProbability): ExactCountProbability {
    const divisor = rationalDivisor(numerator, denominator);
    return [numerator / divisor, denominator / divisor];
}

export function binomialMoments({trials, probability: [a, b]}: BernoulliCountParameters) {
    return {mean: [trials * a, b], variance: [trials * a * (b - a), b ** 2]} as const;
}

export function normalCountAdequacy({trials, probability: [a, b]}: BernoulliCountParameters, minimumExpected: number): boolean {
    return trials * a >= minimumExpected * b && trials * (b - a) >= minimumExpected * b;
}
