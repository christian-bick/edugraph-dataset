export type GradeEightPlanePoint = readonly [x: number, y: number];
export type GradeEightReflectionAxis = 'x' | 'y' | 'y=x' | 'y=-x';

export type GradeEightPlaneMotion =
    | Readonly<{kind: 'rotation'; quarterTurns: 1 | 2 | 3}>
    | Readonly<{kind: 'reflection'; axis: GradeEightReflectionAxis}>
    | Readonly<{kind: 'translation'; offset: GradeEightPlanePoint}>
    | Readonly<{kind: 'dilation'; scale: 0.5 | 2}>;

/** Source geometry followed by one image per motion, with point order establishing correspondence. */
export type PlaneMotionTrial = Readonly<{
    motions: readonly GradeEightPlaneMotion[];
    stages: readonly (readonly GradeEightPlanePoint[])[];
    correspondingMeasures: readonly number[];
}>;

export type PlaneTransformationProblem = Readonly<{
    kind: 'plane-transformation-relations';
    relation: 'line' | 'segment' | 'angle' | 'parallel' | 'congruence' | 'coordinates' | 'similarity';
    trials: readonly PlaneMotionTrial[];
}>;

export type PlaneAngleTheoremProblem = Readonly<{
    kind: 'plane-angle-theorem-relations';
    theorem: 'angle-sum' | 'exterior-angle' | 'parallel-transversal' | 'aa';
    triangle: readonly [GradeEightPlanePoint, GradeEightPlanePoint, GradeEightPlanePoint];
    dilation: number;
    transversalAngles: 'corresponding' | 'alternate' | 'same-side';
}>;

export type PythagoreanProofProblem = Readonly<{
    kind: 'pythagorean-proof-relations';
    direction: 'forward' | 'converse';
    firstLeg: number;
    secondLeg: number;
}>;

export type PythagoreanLengthProblem = Readonly<{
    kind: 'pythagorean-length-relations';
    context: 'plane' | 'space' | 'coordinate';
    firstLeg: number;
    secondLeg: number;
    hypotenuseSquared: number;
    hypotenuse: number;
    start: GradeEightPlanePoint;
    end: GradeEightPlanePoint;
    floorEdges: readonly [number, number];
}>;

export type CurvedSolidVolumeProblem = Readonly<{
    kind: 'curved-solid-volume-relations';
    solid: 'cone' | 'cylinder' | 'sphere';
    radius: number;
    height: number | null;
    offset: number;
    volumePiNumerator: number;
    volumePiDenominator: number;
    givenDiameter: boolean;
}>;
