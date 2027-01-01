import type {SignedRational, StatementAssignmentCheck} from './problems.ts';

export type IntegerPlanePoint = Readonly<{x: number; y: number}>;

/** Continuous time and signed displacement from a fixed starting position. */
export type SignedProportionalLineProblem = Readonly<{
    kind: 'signed-proportional-line';
    slope: SignedRational;
    origin: IntegerPlanePoint;
    comparison: IntegerPlanePoint;
    rise: number;
    run: number;
    extent: number;
    slopeTriangle: SlopeTriangle;
}>;

export type SlopeTriangle = Readonly<{
    start: IntegerPlanePoint;
    corner: IntegerPlanePoint;
    end: IntegerPlanePoint;
    rise: number;
    run: number;
}>;

export type SlopeTriangleProblem = Readonly<{
    kind: 'slope-triangle-configurations';
    profile: 'similar-triangles' | 'through-origin' | 'with-intercept';
    slope: SignedRational;
    intercept: number;
    triangles: readonly [SlopeTriangle, SlopeTriangle];
    extent: number;
}>;

export type AffineEquationTerm = Readonly<{
    kind: 'constant' | 'variable';
    coefficient: SignedRational;
}>;

export type AffineEquationExpression =
    | AffineEquationTerm
    | Readonly<{kind: 'sum'; terms: readonly [AffineEquationExpression, AffineEquationExpression, ...AffineEquationExpression[]]}>
    | Readonly<{kind: 'product'; factor: SignedRational; expression: AffineEquationExpression}>;

export type AffineEquationSyntax = Readonly<{
    left: AffineEquationExpression;
    right: AffineEquationExpression;
}>;

export type AffineEquationReduction = Readonly<{
    kind: 'distribute' | 'collect' | 'subtract-variable-term' | 'subtract-constant' | 'divide-by-coefficient';
    equation: AffineEquationSyntax;
    operand?: SignedRational;
}>;

export type AffineEquationSolution =
    | Readonly<{kind: 'one'; value: SignedRational}>
    | Readonly<{kind: 'none' | 'all'}>;

export type SingleVariableAffineProblem = Readonly<{
    kind: 'single-variable-affine-equations';
    profile: 'construct' | 'classify' | 'solve';
    shape: 'unrestricted' | 'one' | 'both';
    equation: AffineEquationSyntax;
    reductions: readonly AffineEquationReduction[];
    solution: AffineEquationSolution;
    substitution: StatementAssignmentCheck | null;
}>;

export type PlanePoint = Readonly<{x: SignedRational; y: SignedRational}>;
export type PlaneLine = Readonly<{a: number; b: number; c: number}>;
export type PlaneLineGeometry = Readonly<{
    endpoints: readonly [PlanePoint, PlanePoint];
    definingPoints: readonly [IntegerPlanePoint, IntegerPlanePoint];
}>;

export type PlaneSystemSolution =
    | Readonly<{kind: 'one'; point: PlanePoint; approximation: Readonly<{x: string; y: string}>}>
    | Readonly<{kind: 'none' | 'all-on-line'}>;

export type PlaneSystemElimination = Readonly<{
    leftMultiplier: number;
    rightMultiplier: number;
    remainder: PlaneLine;
}>;

export type PlaneSystemSubstitution = Readonly<{
    expression: PlaneLine;
    substituted: PlaneLine;
    eliminated: 'x' | 'y';
}>;

export type PlaneSystemTrial = Readonly<{x: number; y: number; secondLeft: number; matches: boolean}>;
export type PlaneSystemTrialStudy = Readonly<{
    rows: readonly PlaneSystemTrial[];
    graphStep: 1;
}>;

export type PlanarLinearSystemProblem = Readonly<{
    kind: 'planar-linear-systems';
    profile: 'correspondence' | 'substitution' | 'elimination' | 'estimate' | 'inspection' | 'model' | 'trials' | 'method-comparison';
    lines: readonly [PlaneLine, PlaneLine];
    geometry: readonly [PlaneLineGeometry, PlaneLineGeometry];
    extent: number;
    solution: PlaneSystemSolution;
    witness: Readonly<{point: PlanePoint; leftValues: readonly [SignedRational, SignedRational]}>;
    elimination: PlaneSystemElimination;
    substitution: PlaneSystemSubstitution | null;
    trialStudy?: PlaneSystemTrialStudy;
}>;
