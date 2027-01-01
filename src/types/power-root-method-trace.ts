import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';

export type RootBracket = readonly [lower: number, upper: number];
export type BisectionStep = Readonly<{
    bracket: RootBracket;
    midpoint: number;
    square: number;
    next: RootBracket;
}>;
export type RootTrace = Readonly<{seed: RootBracket; steps: readonly BisectionStep[]; result: RootBracket}>;
export type PowerTracePlan = Readonly<{
    kind: 'power-root-method-trace'; operation: 'power'; base: number; exponent: number;
    products: readonly number[]; proposedMultiplier: number; proposedProducts: readonly number[];
}>;
export type RootTracePlan = Readonly<{
    kind: 'power-root-method-trace'; operation: 'root'; radicand: number; updates: number;
    trace: RootTrace; proposedTrace: RootTrace; reverseUpdateAt: number | null;
    sheet: Readonly<{trace: RootTrace; updates: number}>;
}>;
export type PowerRootMethodTraceProblem = PowerTracePlan | RootTracePlan;

export function runningProducts(multiplier: number, steps: number): number[] {
    const products = [1];
    for (let index = 0; index < steps; index++) products.push(products.at(-1)! * multiplier);
    return products;
}

/** Dyadic midpoints are represented exactly for the bounded number of updates. */
export function bisectSquareRoot(radicand: number, seed: RootBracket, updates: number, reverseUpdateAt: number | null = null): RootTrace {
    const steps: BisectionStep[] = [];
    let bracket = seed;
    for (let index = 0; index < updates; index++) {
        const [lower, upper] = bracket;
        const midpoint = (lower + upper) / 2;
        const square = midpoint * midpoint;
        const keepUpperHalf = (square < radicand) !== (index === reverseUpdateAt);
        const next: RootBracket = keepUpperHalf ? [midpoint, upper] : [lower, midpoint];
        steps.push({bracket, midpoint, square, next});
        bracket = next;
    }
    return {seed, steps, result: bracket};
}

const sameTuple = (actual: unknown, expected: readonly number[]) => isDenseArray(actual)
    && actual.length === expected.length && actual.every((value, index) => value === expected[index]);

function sameRootTrace(actual: unknown, expected: RootTrace) {
    return isRecord(actual) && sameTuple(actual.seed, expected.seed) && sameTuple(actual.result, expected.result)
        && isDenseArray(actual.steps) && actual.steps.length === expected.steps.length && actual.steps.every((step, index) => {
            const expectedStep = expected.steps[index]!;
            return isRecord(step) && step.midpoint === expectedStep.midpoint && step.square === expectedStep.square
                && sameTuple(step.bracket, expectedStep.bracket) && sameTuple(step.next, expectedStep.next);
        });
}

export const isIrrationalRootSheetInput = (input: unknown): input is number =>
    isSafeInteger(input) && input >= 2 && input <= 99 && !Number.isInteger(Math.sqrt(input));

export function isPowerRootMethodTraceProblem(value: unknown): value is PowerRootMethodTraceProblem {
    if (!isRecord(value) || value.kind !== 'power-root-method-trace') return false;
    if (value.operation === 'power') {
        const {base, exponent, products, proposedMultiplier, proposedProducts} = value;
        if (!isSafeInteger(base) || base < 2 || base > 7 || !isSafeInteger(exponent) || exponent < 3 || exponent > 6
            || (proposedMultiplier !== base && proposedMultiplier !== base + 1) || !isDenseArray(proposedProducts)) return false;
        const proposedSteps = proposedProducts.length - 1;
        return sameTuple(products, runningProducts(base, exponent))
            && (proposedSteps === exponent || proposedSteps === exponent - 1 && proposedMultiplier === base)
            && sameTuple(proposedProducts, runningProducts(proposedMultiplier, proposedSteps));
    }
    const {radicand, updates, trace, proposedTrace, reverseUpdateAt, sheet} = value;
    if (value.operation !== 'root' || !isIrrationalRootSheetInput(radicand) || !isSafeInteger(updates) || updates < 3 || updates > 5
        || (reverseUpdateAt !== null && (!isSafeInteger(reverseUpdateAt) || reverseUpdateAt < 0 || reverseUpdateAt >= updates))
        || !isRecord(sheet) || sheet.updates !== 6 || !sameRootTrace(sheet.trace, bisectSquareRoot(radicand, [0, 10], 6))) return false;
    const floor = Math.floor(Math.sqrt(radicand));
    const seed: RootBracket = [0, floor + 1];
    return sameRootTrace(trace, bisectSquareRoot(radicand, seed, updates))
        && sameRootTrace(proposedTrace, bisectSquareRoot(radicand, seed, updates, reverseUpdateAt));
}
