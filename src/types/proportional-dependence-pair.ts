export type ProportionalRow = readonly [input: number, output: number];

export type ProportionalDependencePairProblem = Readonly<{
    kind: 'proportional-dependence-pair';
    direct: Readonly<{rate: number; rows: readonly [ProportionalRow, ProportionalRow, ProportionalRow]}>;
    inverse: Readonly<{product: number; rows: readonly [ProportionalRow, ProportionalRow, ProportionalRow]}>;
    inverseFirst: boolean;
}>;
