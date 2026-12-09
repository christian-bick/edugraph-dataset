/** A time-domain sinusoid with exact quarter-period reference points. */
export type SinusoidalModelProblem = Readonly<{
    kind: 'sinusoidal-model-relations';
    function: 'sine' | 'cosine';
    context: 'water-level' | 'platform-height' | 'temperature';
    amplitude: number;
    midline: number;
    period: number;
    phase: number;
    referencePoints: readonly Readonly<{x: number; y: number}>[];
}>;
