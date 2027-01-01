import type {SignedRational} from './problems.ts';

export const hypothesisTestContexts = ['spinner', 'bonus-game', 'signal-light'] as const;
export type HypothesisTestContext = typeof hypothesisTestContexts[number];

export type HypothesisTestSettings = Readonly<{
    context: HypothesisTestContext;
    trials: number;
    observed: number;
    nullRate: SignedRational;
    alternativeRate: SignedRational;
    level: SignedRational;
}>;

/** Exact upper-tail binomial test at a prespecified level against one concrete higher rate. */
export type HypothesisTestReport = HypothesisTestSettings & Readonly<{
    kind: 'binomial-hypothesis-test';
    rejectionAt: number;
    pValue: SignedRational;
    typeOne: SignedRational;
    typeTwo: SignedRational;
    power: SignedRational;
}>;
