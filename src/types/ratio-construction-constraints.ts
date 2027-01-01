export type RatioConstructionProblem = Readonly<{
    kind: 'ratio-construction';
    ratio: 'sine' | 'cosine' | 'tangent';
    adjacent: number;
    opposite: number;
    hypotenuse: number;
}>;
