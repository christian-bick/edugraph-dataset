import type {PlaneLinePositionProof} from './plane-line-position-proof.ts';
import type {TriangleSimilarityProof} from './triangle-similarity-proofs.ts';

export type PlaneCoordinatePair = readonly [x: number, y: number];

export type PlaneGridResizeFactor = 2 | 0.5;
export type PlaneGridResizePolygon = readonly [
    PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair,
    PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair
];

/** An integral outline and its dilation about the fixed first corner on a sixteen-square grid. */
export type PlaneGridResizingProblem = Readonly<{
    kind: 'plane-grid-resizing';
    gridSize: 16;
    source: PlaneGridResizePolygon;
    anchor: PlaneCoordinatePair;
    factor: PlaneGridResizeFactor;
    image: PlaneGridResizePolygon;
}>;
export type PlaneReflectionAxis = 'x' | 'y' | 'y=x' | 'y=-x';

export type PlaneMotion =
    | Readonly<{kind: 'rotation'; quarterTurns: 1 | 2 | 3}>
    | Readonly<{kind: 'reflection'; axis: PlaneReflectionAxis}>
    | Readonly<{kind: 'translation'; offset: PlaneCoordinatePair}>
    | Readonly<{kind: 'dilation'; scale: 0.5 | 2}>;

export type PlaneGridMotionKind = 'reflection' | 'rotation' | 'translation';

export type PlaneGridMotionPolygon = readonly [
    PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair,
    PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair
];

/** One unnumbered lattice and three exact images of the same asymmetric figure. */
export type PlaneGridMotionProblem = Readonly<{
    kind: 'plane-grid-motion';
    gridSize: 16;
    motion: PlaneGridMotionKind;
    source: PlaneGridMotionPolygon;
    reflection: Readonly<{axis: 'vertical' | 'horizontal'; coordinate: number}>;
    /** Counterclockwise quarter-turn count. Three represents one clockwise quarter-turn. */
    rotation: Readonly<{center: PlaneCoordinatePair; quarterTurns: 1 | 3}>;
    translation: Readonly<{offset: PlaneCoordinatePair}>;
    images: Readonly<Record<PlaneGridMotionKind, PlaneGridMotionPolygon>>;
}>;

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
    relation: 'line' | 'segment' | 'angle' | 'parallel' | 'congruence' | 'congruence-decision' | 'coordinates' | 'similarity' | 'symmetry';
    trials: readonly PlaneMotionTrial[];
}>;

export type PlaneAngleTheoremProblem = Readonly<{
    kind: 'plane-angle-theorem-relations';
    theorem: 'angle-sum' | 'exterior-angle' | 'parallel-transversal' | 'aa' | 'parallel-section' | 'proportional-section' | 'perpendicular-lines';
    triangle: readonly [PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair];
    dilation: number;
    transversalAngles: 'corresponding' | 'alternate' | 'same-side';
    linePosition?: PlaneLinePositionProof;
    similarityProof?: TriangleSimilarityProof;
}>;

export type OrnamentMotif = readonly [
    PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair,
    PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair
];

export type OrnamentMotion =
    | Readonly<{kind: 'translation'; offset: PlaneCoordinatePair}>
    | Readonly<{kind: 'rotation'; center: PlaneCoordinatePair; quarterTurns: 1 | 3}>
    | Readonly<{kind: 'reflection'; axisX: number}>;

/** Three repetitions of a pair of motifs, with ordered neighbors and an exact rigid map between them. */
export type MotifTransformationProblem = Readonly<{
    kind: 'motif-transformations';
    motifs: readonly [OrnamentMotif, OrnamentMotif, OrnamentMotif, OrnamentMotif, OrnamentMotif, OrnamentMotif];
    sourceIndex: 2 | 3;
    targetIndex: 2 | 3;
    motion: OrnamentMotion;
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
