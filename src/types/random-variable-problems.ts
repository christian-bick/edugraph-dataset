import type {SignedRational} from './problems.ts';

export type WeightedOutcome = Readonly<{value: number; count: number}>;
export type FiniteScoreSpread = Readonly<{
    expectation: SignedRational;
    rows: readonly Readonly<{difference: SignedRational; weightedSquare: SignedRational}>[];
    variance: SignedRational;
}>;
export type FiniteRandomVariableProblem = Readonly<{
    evidence: 'given' | 'theoretical' | 'empirical';
    unit: 'points';
    sectors: readonly number[];
    distribution: readonly WeightedOutcome[];
    total: number;
    weightedTotal: number;
    spread?: FiniteScoreSpread;
}>;
export type DecisionPayoffProblem = Readonly<{
    profile: 'game' | 'compare' | 'event' | 'conditional' | 'union' | 'expected';
    total: number;
    alternatives: readonly [
        Readonly<{name: string; both: number; onlyA: number; onlyB: number; neither: number; entry: number; success: number; failure: number}>,
        Readonly<{name: string; both: number; onlyA: number; onlyB: number; neither: number; entry: number; success: number; failure: number}>
    ];
}>;
export type FairAllocationProblem = Readonly<{
    participants: readonly string[];
    sectors: number;
    biasedGroups: readonly number[];
    draw: number;
}>;
