export type ChanceRun = Readonly<{hits: number; trials: number}>;
export type SimulationRun = ChanceRun & Readonly<{discarded: number}>;
export type ChanceRunBatch = readonly [ChanceRun, ChanceRun, ChanceRun, ...ChanceRun[]];

export type RepeatedChanceRunsProblem = Readonly<{kind: 'repeated-chance-runs'}> & (
    | Readonly<{source: 'simulation'; experiment: 'board-race' | 'robot-route' | 'target-drop';
        benchmark: Readonly<{numerator: number; denominator: number}>;
        runs: readonly [SimulationRun, SimulationRun, SimulationRun, ...SimulationRun[]]}>
    | Readonly<{source: 'observation'; experiment: 'spinner' | 'replacement-draw';
        model: Readonly<{eventOutcomes: number; equiprobableOutcomes: number}>;
        batches: readonly [ChanceRunBatch, ChanceRunBatch]}>
);
