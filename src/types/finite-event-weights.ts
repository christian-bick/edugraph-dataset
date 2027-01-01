import type {UniformChanceRule} from './problems.ts';

export type FiniteEventRule = UniformChanceRule | Readonly<{kind: 'above'; threshold: number}>;
export type FiniteEventWeightsProblem = Readonly<{
    kind: 'finite-event-weights';
    distribution: 'uniform' | 'weighted';
    outcomes: readonly Readonly<{number: number; weight: number}>[];
    totalWeight: 4 | 5 | 8 | 10 | 100;
    event: Readonly<{rule: FiniteEventRule; outcomeNumbers: readonly number[]; totalWeight: number}>;
}>;
