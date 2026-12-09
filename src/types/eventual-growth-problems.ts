export type EventualGrowthProblem = Readonly<{
    degree: 1 | 2 | 3 | 4;
    factor: number;
    shift: number;
    coefficient: number;
    base: 2 | 3;
    horizon: number;
    checkpoints: readonly Readonly<{input: number; exponential: number; polynomial: number}>[];
}>;
