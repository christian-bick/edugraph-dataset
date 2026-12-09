import type {TriangleSimilarityProof} from './triangle-similarity-proofs.ts';

export type PlaneCoordinatePair = readonly [x: number, y: number];
export type PlaneReflectionAxis = 'x' | 'y' | 'y=x' | 'y=-x';

export type PlaneMotion =
    | Readonly<{kind: 'rotation'; quarterTurns: 1 | 2 | 3}>
    | Readonly<{kind: 'reflection'; axis: PlaneReflectionAxis}>
    | Readonly<{kind: 'translation'; offset: PlaneCoordinatePair}>
    | Readonly<{kind: 'dilation'; scale: 0.5 | 2}>;

/** Source geometry followed by one image per motion, with point order establishing correspondence. */
export type PlaneMotionTrial = Readonly<{
    motions: readonly PlaneMotion[];
    stages: readonly (readonly PlaneCoordinatePair[])[];
    correspondingMeasures: readonly number[];
    dilationEvidence?: Readonly<{kind:'line-incidence';normal:PlaneCoordinatePair;sourceOffset:number;imageOffset:number}>
        | Readonly<{kind:'segment-ratio';ratio:number}>;
}>;

export type PlaneTransformationProblem = Readonly<{
    kind: 'plane-transformation-relations';
    relation: 'line' | 'segment' | 'angle' | 'parallel' | 'congruence' | 'congruence-decision' | 'coordinates' | 'similarity';
    trials: readonly PlaneMotionTrial[];
}>;

export type PlaneAngleTheoremProblem = Readonly<{
    kind: 'plane-angle-theorem-relations';
    theorem: 'angle-sum' | 'exterior-angle' | 'parallel-transversal' | 'aa' | 'parallel-section' | 'proportional-section';
    triangle: readonly [PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair];
    dilation: number;
    transversalAngles: 'corresponding' | 'alternate' | 'same-side';
    similarityProof?: TriangleSimilarityProof;
}>;

export type PythagoreanProofProblem = Readonly<{
    kind: 'pythagorean-proof-relations';
    direction: 'forward' | 'converse';
    firstLeg: number;
    secondLeg: number;
    similarityProof?: TriangleSimilarityProof;
}>;

export type PythagoreanLengthProblem = Readonly<{
    kind: 'pythagorean-length-relations';
    context: 'plane' | 'space' | 'coordinate';
    firstLeg: number;
    secondLeg: number;
    hypotenuseSquared: number;
    hypotenuse: number;
    start: PlaneCoordinatePair;
    end: PlaneCoordinatePair;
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
