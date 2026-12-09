/** A positive exact side length coefficient × √radicand, in the chosen length unit. */
export type ExactTriangleSide = Readonly<{coefficient: number; radicand: 1 | 2 | 3}>;

export type RightTriangleRatioProblem = Readonly<{
    ratio: 'sine' | 'cosine' | 'tangent';
    adjacent: ExactTriangleSide;
    opposite: ExactTriangleSide;
    hypotenuse: ExactTriangleSide;
    angleDegrees: number;
    /** A common scale from the first right triangle to the second. */
    similarityScale: number;
    complementary: Readonly<{angle: number; given: 'sine' | 'cosine'}>;
    cofunctionWitness: Readonly<{acute: number; complement: number; commonLeg: ExactTriangleSide}> | null;
    specialAngle: 30 | 45 | 60;
    scenario: 'inclined-walkway' | 'roof-strut' | 'sloped-trail';
}>;
