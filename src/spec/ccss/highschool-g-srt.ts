import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';
import {
    euclideanTheoremProofsImplementation
} from './_highschool-euclidean-packages.ts';

const dilationIncidenceExperimentsImplementation = defineImplementationPackage({
    id: 'dilation-incidence-experiments',
    description: 'Experiment with dilation centers and factors to verify line incidence and segment-length scaling.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'plane-transformation-experiment', strategy: 'expand'}
    ]
});

const similarityDecisionImplementation = defineImplementationPackage({
    id: 'similarity-decision',
    description: 'Decide whether a pair of plane figures can be related by a similarity transformation.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'plane-transformation-decision', strategy: 'reuse'}
    ]
});

const triangleSimilarityCorrespondenceImplementation = defineImplementationPackage({
    id: 'triangle-similarity-correspondence',
    description: 'Explain the angle and side correspondences induced by a similarity transformation.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'triangle-correspondence-explanation', strategy: 'new'}
    ]
});

const pythagoreanSimilarityProofImplementation = defineImplementationPackage({
    id: 'pythagorean-similarity-proof',
    description: 'Prove the Pythagorean theorem using similarities formed by the altitude to the hypotenuse.',
    generators: [
        {module: 'pythagorean-proof-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'euclidean-theorem-proof', strategy: 'reuse'}
    ]
});

const triangleCriteriaApplicationsImplementation = defineImplementationPackage({
    id: 'triangle-criteria-applications',
    description: 'Select and apply triangle congruence and similarity criteria in calculations and proofs.',
    generators: [
        {module: 'triangle-criteria-relations', strategy: 'new'}
    ],
    views: [
        {module: 'triangle-criterion-solve', strategy: 'new'},
        {module: 'triangle-criterion-proof', strategy: 'new'}
    ]
});

const rightTriangleRatioDefinitionsImplementation = defineImplementationPackage({
    id: 'right-triangle-ratio-definitions',
    description: 'Define right-triangle ratios and explain their invariance at a fixed acute angle.',
    generators: [
        {module: 'right-triangle-ratio-relations', strategy: 'new'}
    ],
    views: [
        {module: 'right-triangle-ratio-explanation', strategy: 'new'},
        {module: 'right-triangle-ratio-definition', strategy: 'new'}
    ]
});

const complementaryAngleIdentitiesImplementation = defineImplementationPackage({
    id: 'complementary-angle-identities',
    description: 'Derive and apply the relationship between the sine and cosine of complementary angles.',
    generators: [
        {module: 'right-triangle-ratio-relations', strategy: 'new'}
    ],
    views: [
        {module: 'right-triangle-ratio-explanation', strategy: 'new'},
        {module: 'complementary-angle-calculation', strategy: 'new'}
    ]
});

const appliedRightTriangleSolvingImplementation = defineImplementationPackage({
    id: 'applied-right-triangle-solving',
    description: 'Use the Pythagorean theorem and trigonometric ratios to solve applied right-triangle problems.',
    generators: [
        {module: 'right-triangle-ratio-relations', strategy: 'new'}
    ],
    views: [
        {module: 'applied-right-triangle-solve', strategy: 'new'}
    ]
});

const triangleSineAreaDerivationImplementation = defineImplementationPackage({
    id: 'triangle-sine-area-derivation',
    description: 'Draw an auxiliary altitude and derive the sine area formula for a triangle.',
    generators: [
        {module: 'triangle-trigonometric-relations', strategy: 'new'}
    ],
    views: [
        {module: 'triangle-sine-area-derivation', strategy: 'new'}
    ]
});

const triangleTrigonometricLawsImplementation = defineImplementationPackage({
    id: 'triangle-trigonometric-laws',
    description: 'Prove the Laws of Sines and Cosines and apply them to triangle problems.',
    generators: [
        {module: 'triangle-trigonometric-relations', strategy: 'new'}
    ],
    views: [
        {module: 'euclidean-theorem-proof', strategy: 'reuse'},
        {module: 'triangle-law-problem', strategy: 'new'}
    ]
});

const triangleLawMeasurementsImplementation = defineImplementationPackage({
    id: 'triangle-law-measurements',
    description: 'Calculate unknown triangle lengths and angles from valid sine-law or cosine-law data.',
    generators: [
        {module: 'triangle-trigonometric-relations', strategy: 'new'}
    ],
    views: [
        {module: 'triangle-law-problem', strategy: 'new'}
    ]
});

const triangleCriteria = [
    [Area.SSSTriangleCongruence],
    [Area.SASTriangleCongruence],
    [Area.ASATriangleCongruence],
    [Area.AATriangleSimilarity],
    [Area.SASTriangleSimilarity],
    [Area.SSSTriangleSimilarity]
];

const acuteAngleRatios = [[Area.Sine], [Area.Cosine], [Area.Tangent]];

const triangleLaws = [[Area.LawOfSines], [Area.LawOfCosines]];

// G-SRT.A

const verifyDilationLinesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Dilation, Area.Line, Area.ParallelismRelation, Scope.VisualGeometry,
        Ability.HypothesisValidation
    ]);

const verifyDilationLengthsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Dilation, Area.LineSegment, Area.MeasuringLength, Area.ProportionalScaling,
        Scope.VisualGeometry, Ability.HypothesisValidation
    ]);

const decideSimilarityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SimilarityRelation, Area.GeometricTransformations, Scope.TwoDimensional,
        Ability.ConceptClassification, Ability.SpatialInterpretation
    ]);

const explainTriangleCorrespondenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SimilarityRelation, Area.Triangle, Area.Dilation, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const establishAaSimilarityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AATriangleSimilarity, Area.Dilation, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

// G-SRT.B

const proveTriangleProportionalityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TriangleProportionalityTheorem, Area.AATriangleSimilarity, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const proveConverseTriangleProportionalityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TriangleProportionalityTheorem, Area.SASTriangleSimilarity, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const provePythagoreanBySimilarityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PythagoreanTheorem, Area.AATriangleSimilarity, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const solveWithTriangleCriteriaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Ability.ProcedureIdentification, Ability.ProcedureExecution
    ])
    .applyLabelVariants(triangleCriteria);

const proveWithTriangleCriteriaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.DirectProof, Ability.ProcedureIdentification, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ])
    .applyLabelVariants(triangleCriteria);

// G-SRT.C

const explainRightTriangleRatiosBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AATriangleSimilarity, Area.RightTriangle, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ])
    .applyLabelVariants(acuteAngleRatios);

const defineRightTriangleRatiosBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AcuteAngle, Area.RightTriangle, Ability.TextualArticulation
    ])
    .applyLabelVariants(acuteAngleRatios);

const explainComplementaryAngleIdentityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ComplementaryAngleIdentities, Area.RightTriangle, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const useComplementaryAngleIdentityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ComplementaryAngleIdentities, Ability.ProcedureExecution
    ]);

const solveAppliedRightTriangleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.RightTriangle, Area.PythagoreanTheorem, Ability.TextualReception,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(acuteAngleRatios);

// G-SRT.D

const deriveSineAreaFormulaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TriangleSineAreaFormula, Area.PerpendicularityRelation, Area.Sine,
        Ability.SpatialGeneration, Ability.ProcedureDerivation
    ]);

const proveLawOfSinesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.LawOfSines, Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const proveLawOfCosinesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.LawOfCosines, Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const solveWithTriangleLawsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(triangleLaws);

const findTriangleMeasurementsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(triangleLaws)
    .applyLabelVariants([[Area.RightTriangle], [Area.AcuteTriangle], [Area.ObtuseTriangle]])
    .applyLabelVariants([[Area.LengthCalculation], [Area.AngleCalculation]]);

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'G-SRT.A.1a-verify-dilation-lines', verifyDilationLinesBuilder, dilationIncidenceExperimentsImplementation,
        'Plot the images of marked points under several positive, nonunit scale factors. Compare lines'
        + ' through and away from the named center. Record enough image points to distinguish the same'
        + ' entire line from a distinct parallel line.'
    ),
    ...toImplementationTodos(
        'G-SRT.A.1b-verify-dilation-lengths', verifyDilationLengthsBuilder,
        dilationIncidenceExperimentsImplementation,
        'Measure corresponding segments in trial diagrams, divide image length by original length, and'
        + ' compare the quotients with the given factors for an enlargement and a reduction.'
    ),
    ...toImplementationTodos(
        'G-SRT.A.2-decide-similarity', decideSimilarityBuilder, similarityDecisionImplementation,
        'Inspect corresponding vertices of plane figures. Give a similarity transformation or sequence'
        + ' for a positive decision, or use a failed invariant to rule out every such map. Include'
        + ' dissimilar pairs and congruent pairs with scale factor one.'
    ),
    ...toImplementationTodos(
        'G-SRT.A.2-explain-triangle-correspondence', explainTriangleCorrespondenceBuilder,
        triangleSimilarityCorrespondenceImplementation,
        'Given a triangle and its image, justify why a dilation multiplies every side by the same'
        + ' factor and preserves every angle, and why following it by rigid motion preserves those'
        + ' relationships. Name the correspondence for every vertex and side.'
    ),
    ...toImplementationTodos(
        'G-SRT.A.3-establish-aa-similarity', establishAaSimilarityBuilder, euclideanTheoremProofsImplementation,
        'Given arbitrary nondegenerate triangles with two equal pairs of corresponding angles, prove'
        + ' AA in writing. Dilate to match the sides between the marked angles, then align them by a'
        + ' rigid motion with the third vertices on the same side. Explain why the equal angles'
        + ' determine the same two rays and why their unique intersection forces the third vertices to'
        + ' coincide.'
    ),
    ...toImplementationTodos(
        'G-SRT.B.4-prove-triangle-proportionality', proveTriangleProportionalityBuilder,
        euclideanTheoremProofsImplementation,
        'From the marked parallel line, establish corresponding angles and AA similarity. Explain in'
        + ' words how the resulting side ratios give proportional divisions on the other two sides for'
        + ' arbitrary admissible lengths.'
    ),
    ...toImplementationTodos(
        'G-SRT.B.4-prove-converse-triangle-proportionality', proveConverseTriangleProportionalityBuilder,
        euclideanTheoremProofsImplementation,
        'Explain in words how the proportional divisions give corresponding whole-side ratios. Use the'
        + ' common included angle to prove SAS similarity and infer parallelism from equal corresponding'
        + ' angles.'
    ),
    ...toImplementationTodos(
        'G-SRT.B.4-prove-pythagorean-by-similarity', provePythagoreanBySimilarityBuilder,
        pythagoreanSimilarityProofImplementation,
        'Drop the altitude to the hypotenuse of a general right triangle. Explain in words why the'
        + ' smaller triangles are similar to the original. Derive each leg-square relation and add them'
        + ' to obtain the theorem.'
    ),
    ...toImplementationTodos(
        'G-SRT.B.5-solve-with-triangle-criteria', solveWithTriangleCriteriaBuilder,
        triangleCriteriaApplicationsImplementation,
        'Use givens in a composite figure to identify a sufficient criterion. Calculate a requested'
        + ' side or angle by using congruence or proportional correspondence.'
    ),
    ...toImplementationTodos(
        'G-SRT.B.5-prove-with-triangle-criteria', proveWithTriangleCriteriaBuilder,
        triangleCriteriaApplicationsImplementation,
        'Identify a sufficient triangle criterion in a larger figure. Explain in words why its'
        + ' hypotheses hold and how the resulting correspondence establishes the further geometric claim.'
    ),
    ...toImplementationTodos(
        'G-SRT.C.6-explain-right-triangle-ratios', explainRightTriangleRatiosBuilder,
        rightTriangleRatioDefinitionsImplementation,
        'Compare differently sized right triangles with a common acute angle. Use AA and cancellation'
        + ' of the common scale factor to justify invariance of the indicated opposite, adjacent or'
        + ' hypotenuse ratio.'
    ),
    ...toImplementationTodos(
        'G-SRT.C.6-define-right-triangle-ratios', defineRightTriangleRatiosBuilder,
        rightTriangleRatioDefinitionsImplementation,
        'Mark the reference angle. Ask for a definition in words of the named ratio using the labeled'
        + ' sides. Identify the hypotenuse and the adjacent or opposite leg as needed.'
    ),
    ...toImplementationTodos(
        'G-SRT.C.7-explain-complementary-angle-identity', explainComplementaryAngleIdentityBuilder,
        complementaryAngleIdentitiesImplementation,
        'Show why the leg opposite one acute angle is adjacent to its complement and the hypotenuse is'
        + ' shared. Express the resulting sine–cosine equality.'
    ),
    ...toImplementationTodos(
        'G-SRT.C.7-use-complementary-angle-identity', useComplementaryAngleIdentityBuilder,
        complementaryAngleIdentitiesImplementation,
        'Given an angle or function value, recover the corresponding sine or cosine using'
        + ' complementary measures. Accept both directions of the same identity.'
    ),
    ...toImplementationTodos(
        'G-SRT.C.8-solve-applied-right-triangle', solveAppliedRightTriangleBuilder,
        appliedRightTriangleSolvingImplementation,
        'Translate indispensable measurements or a requested physical quantity from the story. Use the'
        + ' Pythagorean relation and the selected trigonometric ratio to recover missing lengths and'
        + ' angles, then report units.'
    ),
    ...toImplementationTodos(
        'G-SRT.D.9-derive-sine-area-formula', deriveSineAreaFormulaBuilder,
        triangleSineAreaDerivationImplementation,
        'Draw the auxiliary altitude to the opposite side or its extension. Label the height via the'
        + ' sine of the included angle and substitute it in the base–height formula. Show how an'
        + ' exterior altitude works for an obtuse included angle.'
    ),
    ...toImplementationTodos(
        'G-SRT.D.10-prove-law-of-sines', proveLawOfSinesBuilder, triangleTrigonometricLawsImplementation,
        'Construct an altitude. Explain in writing why its two expressions link opposite side–sine'
        + ' pairs. Relabel to obtain the full relation and justify the obtuse case.'
    ),
    ...toImplementationTodos(
        'G-SRT.D.10-prove-law-of-cosines', proveLawOfCosinesBuilder, triangleTrigonometricLawsImplementation,
        'Resolve a side into its projection and perpendicular component. Explain in writing how the'
        + ' Pythagorean theorem and the sine–cosine square identity give the correction term, including'
        + ' its sign for an obtuse angle.'
    ),
    ...toImplementationTodos(
        'G-SRT.D.10-solve-with-triangle-laws', solveWithTriangleLawsBuilder,
        triangleTrigonometricLawsImplementation,
        'Use opposite or included-angle data to solve a problem with the appropriate law. Possible'
        + ' questions include finding a length or deciding whether a triangle with the proposed'
        + ' measurements can exist.'
    ),
    ...toImplementationTodos(
        'G-SRT.D.11-find-triangle-measurements', findTriangleMeasurementsBuilder,
        triangleLawMeasurementsImplementation,
        'Recover a marked side length or angle from appropriate data, identifying the correct'
        + ' angle–side correspondence. For ambiguous sine data return all admissible measurements or use'
        + ' givens that determine the intended triangle.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
