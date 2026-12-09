export type TrigonometricIdentityProblem = Readonly<
    | {kind: 'pythagorean-proof'; referenceTwelfths: number}
    | {kind: 'recover'; quadrant: 1 | 2 | 3 | 4; given: 'sine' | 'cosine' | 'tangent';
        sineNumerator: number; cosineNumerator: number; hypotenuse: number; includeTangent: boolean}
    | {kind: 'addition'; fn: 'sine' | 'cosine' | 'tangent'; secondTwelfths: 2 | 4; sign: 1 | -1}
>;
