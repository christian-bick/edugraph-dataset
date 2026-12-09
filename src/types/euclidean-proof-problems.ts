/** Each branch is a direct deduction under its additional assumptions (two branches for an equivalence). */
export interface EuclideanProofObligation<Given, Claim, Step> {
    givens: readonly Given[];
    claim: Claim;
    derivations: readonly {assumptions: readonly Given[]; steps: readonly Step[]}[];
}

export type TriangleMotionCriterion = 'correspondence' | 'asa' | 'sas' | 'sss';
export type EuclideanVertex = {name: string; x: number; y: number};
export type EuclideanTriangle = readonly [EuclideanVertex, EuclideanVertex, EuclideanVertex];
export type TriangleMotionFact = 'base-length' | 'first-leg' | 'second-leg' | 'first-angle' | 'second-angle'
    | 'third-angle' | 'rigid-motion-map';
export type TriangleMotionDeduction =
    | {result: 'all-parts-equal'; by: 'isometry-invariants'}
    | {result: 'bases-coincide'; by: 'translation-and-rotation'}
    | {result: 'same-half-plane'; by: 'base-line-reflection'}
    | {result: 'third-vertices-coincide'; by: 'two-rays' | 'ray-and-distance' | 'two-distances'}
    | {result: 'triangles-congruent'; by: 'composition-of-isometries'};

export interface TriangleMotionProof extends EuclideanProofObligation<
    TriangleMotionFact, 'correspondence-equivalence' | 'rigid-motion-map', TriangleMotionDeduction
> {
    kind: 'triangle-motion-proof';
    criterion: TriangleMotionCriterion;
    triangles: readonly [EuclideanTriangle, EuclideanTriangle];
}
