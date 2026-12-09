/** Growth laws pair the contextual initial value and one-step change with exact calibrating values. */
export type GrowthModelProblem = Readonly<{
    kind: 'growth-model-law';
    family: 'affine' | 'exponential';
    context: 'water-capacity' | 'account-balance' | 'material-stock';
    interval: Readonly<{minimum: number; maximum: number}>;
    affine: Readonly<{initial: number; difference: number}>;
    exponential: Readonly<{initial: number; factor: number; percent: number}>;
    points: readonly Readonly<{x: number; y: number}>[];
    equality: Readonly<{input: number; output: number}>;
    classificationOrder: readonly ('fixed-amount' | 'current-percent' | 'original-percent')[];
}>;
