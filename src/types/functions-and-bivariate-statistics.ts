import type {SignedRational} from './problems.ts';
import type {FunctionGraphMembershipStudy, SetCorrespondenceStudy} from './function-correspondence-studies.ts';

export type FunctionPoint = Readonly<{x: number; y: number}>;

export type FunctionCorrespondence = Readonly<{
    inputs: readonly number[];
    pairs: readonly FunctionPoint[];
    missingInput: number | null;
    conflictingInput: number | null;
}>;

export type FunctionCorrespondencesProblem = Readonly<{
    kind: 'function-correspondences';
    valid: FunctionCorrespondence;
    alternatives: readonly [FunctionCorrespondence, FunctionCorrespondence];
    membership: Readonly<{present: FunctionPoint; absent: FunctionPoint}>;
    setStudy?: SetCorrespondenceStudy;
    equationGraph?: FunctionGraphMembershipStudy;
}>;

export type AffineRule = Readonly<{
    slope: number;
    intercept: number;
    points: readonly FunctionPoint[];
    direction: 'increasing' | 'decreasing' | 'constant';
}>;

export type PairedFunctionRelationsProblem = Readonly<{
    kind: 'paired-function-relations';
    property: 'rate' | 'monotonicity' | 'unit-rate';
    first: AffineRule;
    second: AffineRule;
    comparison: -1 | 0 | 1;
    interval: readonly [number, number];
}>;

export type FunctionSegment = Readonly<{
    start: FunctionPoint;
    end: FunctionPoint;
    form: 'straight' | 'curved';
    control?: FunctionPoint;
    direction: AffineRule['direction'];
}>;

export type FunctionGraphsProblem = Readonly<{
    kind: 'function-graphs';
    relation:
        | Readonly<{kind: 'affine'; rule: AffineRule}>
        | Readonly<{kind: 'quadratic'; factor: number; points: readonly [FunctionPoint, FunctionPoint, FunctionPoint];
            firstRate: number; secondRate: number}>
        | Readonly<{kind: 'piecewise'; segments: readonly FunctionSegment[]}>
        | FunctionPropertyEvidence;
}>;

export type FunctionPropertyEvidence = Readonly<
    | {kind: 'lookup'; rule: AffineRule; asked: number; inDomain: boolean}
    | {kind: 'notation-context'; time: number; degrees: number}
    | {kind: 'context-domain'; context: 'engines' | 'tank'; points: readonly FunctionPoint[]}
    | {kind: 'parity'; property: 'even' | 'odd' | 'neither'; factor: number; constant: number}
>;

export type MeasuredQuantity = Readonly<{name: string; unit: string}>;
export const signedAffineContexts = {
    temperature: {input: {name: 'Elapsed time', unit: 'hours'}, output: {name: 'Air temperature', unit: '°C'}},
    elevation: {input: {name: 'Elapsed time', unit: 'seconds'}, output: {name: 'Height relative to a marker', unit: 'meters'}},
    position: {input: {name: 'Elapsed time', unit: 'minutes'}, output: {name: 'Position relative to a checkpoint', unit: 'meters'}}
} as const;
export type SignedAffineContext = keyof typeof signedAffineContexts;
export type SignedAffineApplication = Readonly<{
    context: SignedAffineContext;
    interval: readonly [0, number];
    point: FunctionPoint;
}>;
type SignedAffineQuantityEvidence = Readonly<{
    kind: 'signed-affine-quantity';
    input: MeasuredQuantity;
    output: MeasuredQuantity;
    relation: AffineRule;
    parameterWitness: Readonly<{
        first: FunctionPoint;
        second: FunctionPoint;
        inputDifference: number;
        outputDifference: number;
        initial: FunctionPoint;
    }>;
}>;
export type SignedAffineQuantityProblem = SignedAffineQuantityEvidence & Readonly<
    | {source: 'signed-model' | 'signed-parameters' | 'signed-equation'; application?: never}
    | {source: 'signed-prediction' | 'signed-inversion'; application: SignedAffineApplication}
>;

export type BivariateFitEvidence = Readonly<{
    above: number;
    below: number;
    largestGap: number;
}>;

type BivariateModelEvidence = Readonly<{
    kind: 'bivariate-measurements';
    input: MeasuredQuantity;
    output: MeasuredQuantity;
    observations: readonly FunctionPoint[];
    curvedComparison: readonly FunctionPoint[];
    model: AffineRule;
    residuals: readonly Readonly<{point: FunctionPoint; predicted: number; difference: number}>[];
    prediction: Readonly<{input: number; output: number}>;
}>;

export type BivariateModelObservationProblem = BivariateModelEvidence & Readonly<{
    profile: 'paired' | 'linear-model' | 'prediction' | 'parameters' | import('./bivariate-model-study.ts').BivariateStudyProfile;
    study?: import('./bivariate-model-study.ts').BivariateModelStudy;
}>;

export type BivariateResidualAssessmentProblem = BivariateModelEvidence & Readonly<{
    profile: 'residuals';
    fitEvidence: BivariateFitEvidence;
}>;

export type QualitativeAssociationCases = readonly [
    Readonly<{kind: 'positive-linear'; points: readonly FunctionPoint[];
        outlier: FunctionPoint; slope: number; intercept: number}>,
    Readonly<{kind: 'decreasing-curved'; points: readonly FunctionPoint[]}>,
    Readonly<{kind: 'two-clusters'; points: readonly FunctionPoint[];
        first: readonly FunctionPoint[]; second: readonly FunctionPoint[]}>
];

export type QualitativeBivariateMeasurementProblem = Readonly<{
    kind: 'bivariate-measurements';
    profile: 'qualitative-association';
    input: MeasuredQuantity;
    output: MeasuredQuantity;
    cases: QualitativeAssociationCases;
}>;

export type CategoryPair = readonly [number, number];
export type CategoricalEventSample = Readonly<{
    population: 'students at the sampled school'; sampling: 'simple-random-sample'; recordSelection: 'uniform';
    /** A row condition targets column level zero; a column condition targets row level zero. */
    group: 0 | 1; jointProbability: SignedRational; rowProbability: SignedRational;
    columnProbability: SignedRational; productOfMarginals: SignedRational; independent: boolean;
}>;
export type BivariateCategoricalDataProblem = Readonly<{
    kind: 'bivariate-categorical-data';
    measure: 'counts' | 'relative' | 'conditional';
    row: Readonly<{name: string; levels: readonly [string, string]}>;
    column: Readonly<{name: string; levels: readonly [string, string]}>;
    subjects: readonly (readonly [0 | 1, 0 | 1])[];
    counts: readonly [CategoryPair, CategoryPair];
    rowTotals: CategoryPair;
    columnTotals: CategoryPair;
    total: number;
    eventSample?: CategoricalEventSample;
    conditional: Readonly<{orientation: 'row' | 'column'; numerators: CategoryPair;
        denominators: CategoryPair; proportions: readonly [SignedRational, SignedRational]; differs: boolean}>;
}>;
