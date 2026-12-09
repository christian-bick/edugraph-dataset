import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos,
    toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';
import {
    euclideanConstructionDrawingImplementation,
    euclideanTheoremProofsImplementation,
    straightedgeAndCompassMethods
} from './_highschool-euclidean-packages.ts';

const euclideanPrimitiveDefinitionsImplementation = defineImplementationPackage({
    id: 'euclidean-primitive-definitions',
    description: 'Define Euclidean primitives using their incidence, distance and angle conditions.',
    generators: [
        {module: 'geometry-primitives', strategy: 'expand'}
    ],
    views: [
        {module: 'euclidean-definition-writing', strategy: 'new'}
    ]
});

const planeMapRepresentationsImplementation = defineImplementationPackage({
    id: 'plane-map-representations',
    description: 'Construct point images and record the correspondences of a specified plane map.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'plane-map-representation', strategy: 'new'}
    ]
});

const planeMapFunctionsImplementation = defineImplementationPackage({
    id: 'plane-map-functions',
    description: 'Explain the input, image and domain-to-codomain assignment of a plane transformation.',
    generators: [
        {module: 'plane-point-function-relations', strategy: 'new'}
    ],
    views: [
        {module: 'plane-map-function-explanation', strategy: 'new'}
    ]
});

const rigidMotionDefinitionsImplementation = defineImplementationPackage({
    id: 'rigid-motion-definitions',
    description: 'Derive geometric definitions of rotations, reflections and translations.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'rigid-motion-definition', strategy: 'new'}
    ]
});

const rigidMotionImageDrawingImplementation = defineImplementationPackage({
    id: 'rigid-motion-image-drawing',
    description: 'Draw the image of a complete figure under a specified rigid motion.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'reuse'}
    ],
    views: [
        {module: 'rigid-motion-image-drawing', strategy: 'new'}
    ]
});

const geometricallyDescribedRigidMotionImplementation = defineImplementationPackage({
    id: 'geometrically-described-rigid-motion',
    description: 'Apply a verbal geometric description of a rigid motion to named points.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'reuse'}
    ],
    views: [
        {module: 'rigid-motion-image-correspondence', strategy: 'new'}
    ]
});

const rigidMotionPredictionImplementation = defineImplementationPackage({
    id: 'rigid-motion-prediction',
    description: 'Predict and explain the position or orientation of a feature under a rigid motion.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'reuse'}
    ],
    views: [
        {module: 'rigid-motion-image-prediction', strategy: 'new'}
    ]
});

const rigidMotionCongruenceDecisionImplementation = defineImplementationPackage({
    id: 'rigid-motion-congruence-decision',
    description: 'Decide congruence using a rigid alignment or a violated invariant.',
    generators: [
        {module: 'plane-transformation-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'plane-transformation-decision', strategy: 'new'}
    ]
});

const rigidMotionTriangleCongruenceProofsImplementation = defineImplementationPackage({
    id: 'rigid-motion-triangle-congruence-proofs',
    description: 'Prove triangle congruence and its criteria by aligning corresponding features with rigid motions.',
    generators: [
        {module: 'triangle-congruence-motion-relations', strategy: 'new'}
    ],
    views: [
        {module: 'euclidean-theorem-proof', strategy: 'new'}
    ]
});

const planeMetricPreservationImplementation = defineImplementationPackage({
    id: 'plane-metric-preservation',
    description: 'Classify plane transformations by preservation of every pairwise distance and explain their angle behavior.',
    generators: [
        {module: 'plane-map-metric-relations', strategy: 'new'}
    ],
    views: [{module: 'plane-isometry-classification', strategy: 'new'}]
});

const polygonSymmetriesImplementation = defineImplementationPackage({
    id: 'polygon-symmetries',
    description: 'Describe every rotation and reflection that maps a given polygon onto itself.',
    generators: [
        {module: 'polygon-symmetry-relations', strategy: 'new'}
    ],
    views: [{module: 'polygon-symmetry-description', strategy: 'new'}]
});

const constructionMethods = [
    ...straightedgeAndCompassMethods,
    [Area.FoldingConstruction, Scope.FoldingPaper]
];

const rigidMotions = [[Area.Rotation], [Area.Reflection], [Area.Translation]];

// G-CO.A

const specifyRigidMotionSequenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation, Scope.TwoDimensional, Ability.SpatialGeneration,
        Ability.TextualArticulation
    ])
    .applyLabelVariants([...rigidMotions, [Area.Rotation, Area.Reflection, Area.Translation]]);

const defineAngleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Angle, Area.Ray, Area.Point, Ability.ConceptSpecification, Ability.TextualArticulation
    ]);

const defineCircleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.Point, Ability.ConceptSpecification, Ability.TextualArticulation
    ]);

const definePerpendicularBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PerpendicularityRelation, Area.Line, Area.RightAngle, Ability.ConceptSpecification,
        Ability.TextualArticulation
    ]);

const defineParallelBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParallelismRelation, Area.Line, Area.Plane, Ability.ConceptSpecification,
        Ability.TextualArticulation
    ]);

const defineSegmentBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.LineSegment, Area.Line, Area.Point, Ability.ConceptSpecification,
        Ability.TextualArticulation
    ]);

const representPlaneMapBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.GeometricTransformations, Scope.TwoDimensional, Ability.SpatialGeneration,
        Ability.VisualArticulation
    ]);

const describePointFunctionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.GeometricTransformations, Area.FunctionCorrespondence, Area.FunctionDomain,
        Area.FunctionCodomain, Scope.TwoDimensional, Ability.TextualArticulation
    ]);

const classifyPlaneIsometriesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EuclideanIsometry, Scope.TwoDimensional, Ability.ConceptClassification
]);

const describePolygonSymmetriesBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.SymmetryRelation, Area.Rotation, Area.Reflection, Ability.SpatialInterpretation,
        Ability.TextualArticulation])
    .applyLabelVariants([[Area.Rectangle], [Area.Parallelogram], [Area.Trapezoid], [Area.RegularPolygon]]);

const defineRotationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Rotation, Area.Point, Area.Angle, Area.Circle, Ability.ConceptDerivation,
        Ability.TextualArticulation
    ]);

const defineReflectionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Reflection, Area.PerpendicularityRelation, Area.LineSegment, Ability.ConceptDerivation,
        Ability.TextualArticulation
    ]);

const defineTranslationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Translation, Area.ParallelismRelation, Area.LineSegment, Ability.ConceptDerivation,
        Ability.TextualArticulation
    ]);

const drawRigidImageBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.TwoDimensional, Ability.SpatialGeneration, Ability.VisualArticulation
    ])
    .applyLabelVariants(rigidMotions);

// G-CO.B

const applyDescribedMotionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.TwoDimensional, Ability.ProcedureExecution, Ability.TextualReception
    ])
    .applyLabelVariants(rigidMotions);

const predictRigidImageBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.TwoDimensional, Ability.SpatialImagination, Ability.TextualArticulation
    ])
    .applyLabelVariants(rigidMotions);

const decideRigidCongruenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation, Area.GeometricTransformations, Scope.TwoDimensional,
        Ability.ConceptClassification, Ability.SpatialInterpretation
    ]);

const proveTriangleCorrespondenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Triangle, Area.CongruenceRelation, Area.GeometricTransformations, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const deriveTriangleCongruenceCriteriaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.GeometricTransformations, Area.CongruenceRelation, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ])
    .applyLabelVariants([[Area.ASATriangleCongruence], [Area.SASTriangleCongruence], [Area.SSSTriangleCongruence]]);

// G-CO.C

const proveVerticalAnglesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.VerticalAngles, Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const proveTransversalCongruencesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParallelTransversalAngleTheorem, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const provePerpendicularBisectorLocusBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PerpendicularBisectorTheorem, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const proveTriangleAngleSumBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TriangleAngleSum, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const proveIsoscelesBaseAnglesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.IsoscelesTriangleTheorem, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const proveTriangleMidsegmentBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TriangleMidsegmentTheorem, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const proveMedianConcurrencyBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TriangleCentroidTheorem, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const proveOppositeSidesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParallelogramOppositeSidesAndAngles, Area.LineSegment, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const proveOppositeAnglesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParallelogramOppositeSidesAndAngles, Area.Angle, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const proveDiagonalBisectionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParallelogramDiagonalCriterion, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

const proveRectangleDiagonalCriterionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.RectangleDiagonalCriterion, Scope.DirectProof, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);

// G-CO.D

const copySegmentBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.LineSegment, Area.CongruenceRelation, Ability.ProcedureExecution,
        Ability.VisualArticulation
    ])
    .applyLabelVariants(constructionMethods);

const copyAngleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Angle, Area.CongruenceRelation, Ability.ProcedureExecution, Ability.VisualArticulation
    ])
    .applyLabelVariants(constructionMethods);

const constructPerpendicularBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Line, Area.PerpendicularityRelation, Ability.ProcedureExecution,
        Ability.VisualArticulation
    ])
    .applyLabelVariants(constructionMethods);

const constructParallelBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParallelismRelation, Area.Point, Area.Line, Ability.ProcedureExecution,
        Ability.VisualArticulation
    ])
    .applyLabelVariants(constructionMethods);

const constructPerpendicularBisectorBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.LineSegment, Area.PerpendicularBisectorTheorem, Area.PerpendicularityRelation,
        Ability.ProcedureExecution, Ability.VisualArticulation
    ])
    .applyLabelVariants(constructionMethods);

const bisectSegmentBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.SegmentBisection, Area.LineSegment,
        Ability.ProcedureExecution, Ability.VisualArticulation])
    .applyLabelVariants(constructionMethods);

const bisectAngleBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.AngleBisection, Area.Angle,
        Ability.ProcedureExecution, Ability.VisualArticulation])
    .applyLabelVariants(constructionMethods);

const inscribeEquilateralTriangleBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.InscribedRegularPolygonConstruction, Area.EquilateralTriangle,
        Ability.ProcedureExecution, Ability.VisualArticulation])
    .applyLabelVariants(constructionMethods);

const inscribeSquareBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.InscribedRegularPolygonConstruction, Area.Square,
        Ability.ProcedureExecution, Ability.VisualArticulation])
    .applyLabelVariants(constructionMethods);

const inscribeRegularHexagonBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.InscribedRegularPolygonConstruction, Area.Hexagon,
        Ability.ProcedureExecution, Ability.VisualArticulation])
    .applyLabelVariants(constructionMethods);

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'G-CO.A.5-specify-rigid-motion-sequence', specifyRigidMotionSequenceBuilder,
        'From labeled endpoints and available motions, write an ordered map with the center and turn,'
        + ' mirror line or displacement as applicable. Accept another sequence reaching the same'
        + ' endpoint.'
    )
];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'G-CO.A.1-define-angle', defineAngleBuilder, euclideanPrimitiveDefinitionsImplementation,
        'Construct a definition using rays with a common endpoint. Relate turning between the rays to'
        + ' distance along a circular arc at a fixed radius.'
    ),
    ...toImplementationTodos(
        'G-CO.A.1-define-circle', defineCircleBuilder, euclideanPrimitiveDefinitionsImplementation,
        'State the locus of points in a plane at one fixed positive distance from a center. Include'
        + ' the circumference and distinguish the disk.'
    ),
    ...toImplementationTodos(
        'G-CO.A.1-define-perpendicular', definePerpendicularBuilder, euclideanPrimitiveDefinitionsImplementation,
        'Define two intersecting lines by the equal adjacent right angles they form. Name the'
        + ' incidence and angle conditions.'
    ),
    ...toImplementationTodos(
        'G-CO.A.1-define-parallel', defineParallelBuilder, euclideanPrimitiveDefinitionsImplementation,
        'Specify distinct coplanar lines with no common point. Address coplanarity so skew lines fail'
        + ' the definition.'
    ),
    ...toImplementationTodos(
        'G-CO.A.1-define-segment', defineSegmentBuilder, euclideanPrimitiveDefinitionsImplementation,
        'Specify endpoints on a line and all points between them. The labeled endpoints distinguish a'
        + ' segment from a ray.'
    ),
    ...toImplementationTodos(
        'G-CO.A.2-represent-plane-map', representPlaneMapBuilder, planeMapRepresentationsImplementation,
        'Given a rule and labeled source points, draw their images and show the correspondences.'
        + ' Include a rule beyond rigid motions.'
    ),
    ...toImplementationTodos(
        'G-CO.A.2-describe-point-function', describePointFunctionBuilder, planeMapFunctionsImplementation,
        'State the plane as both domain and target set. Use an arbitrary point P and its uniquely'
        + ' specified image T(P), including the rule for an unmarked point.'
    ),
    ...toImplementationTodos(
        'G-CO.A.2-classify-plane-isometries', classifyPlaneIsometriesBuilder,
        planeMetricPreservationImplementation,
        'Compare a translation, a nonunit dilation and a horizontal stretch. Decide which maps'
        + ' preserve distance for every pair of points. Explain the effect on angles, including a'
        + ' dilation that preserves angles but changes lengths.'
    ),
    ...toImplementationTodos(
        'G-CO.A.3-describe-polygon-symmetries', describePolygonSymmetriesBuilder,
        polygonSymmetriesImplementation,
        'Describe every rotation modulo a full turn and every reflection carrying the given polygon'
        + ' onto itself. Specify centers and axes as applicable, and include figures with no'
        + ' reflection symmetry. Use the actual dimensions and side count.'
    ),
    ...toImplementationTodos(
        'G-CO.A.4-define-rotation', defineRotationBuilder, rigidMotionDefinitionsImplementation,
        'Specify a fixed center, common directed angle and equal radii. Account for the center\'s'
        + ' image.'
    ),
    ...toImplementationTodos(
        'G-CO.A.4-define-reflection', defineReflectionBuilder, rigidMotionDefinitionsImplementation,
        'Characterize the mirror line as perpendicular bisector of each nontrivial point–image'
        + ' segment. Include points fixed on the line.'
    ),
    ...toImplementationTodos(
        'G-CO.A.4-define-translation', defineTranslationBuilder, rigidMotionDefinitionsImplementation,
        'Give the common displacement of each point. Distinguish parallel segments of equal length by'
        + ' their common direction.'
    ),
    ...toImplementationTodos(
        'G-CO.A.5-draw-rigid-image', drawRigidImageBuilder, rigidMotionImageDrawingImplementation,
        'Display the given figure, specified center and turn, mirror line or directed displacement.'
        + ' Draw the full image with corresponding vertices and edges.'
    ),
    ...toImplementationTodos(
        'G-CO.B.6-apply-described-motion', applyDescribedMotionBuilder,
        geometricallyDescribedRigidMotionImplementation,
        'Read the geometric description, then locate the images of named points of the figure under'
        + ' its given parameters. The correspondence can be recorded by coordinates or point names.'
    ),
    ...toImplementationTodos(
        'G-CO.B.6-predict-rigid-image', predictRigidImageBuilder, rigidMotionPredictionImplementation,
        'Before any image is supplied, predict where a named feature will lie or how its orientation'
        + ' will change. Explain the prediction from the axis, turn or displacement.'
    ),
    ...toImplementationTodos(
        'G-CO.B.6-decide-rigid-congruence', decideRigidCongruenceBuilder,
        rigidMotionCongruenceDecisionImplementation,
        'Give two figures with unknown congruence. Exhibit a rigid alignment or an incompatible'
        + ' corresponding distance or angle that rules out every alignment. Include negative decisions.'
    ),
    ...toImplementationTodos(
        'G-CO.B.7-prove-triangle-correspondence', proveTriangleCorrespondenceBuilder,
        rigidMotionTriangleCongruenceProofsImplementation,
        'Write a direct proof of both implications for an arbitrary nondegenerate pair of triangles.'
        + ' Explain how an isometry transports corresponding sides and angles and how the equalities in'
        + ' the converse allow an alignment.'
    ),
    ...toImplementationTodos(
        'G-CO.B.8-derive-triangle-congruence-criteria', deriveTriangleCongruenceCriteriaBuilder,
        rigidMotionTriangleCongruenceProofsImplementation,
        'Align the specified corresponding data. Explain in words why they force the remaining vertex,'
        + ' allowing a reflection across an aligned side where needed. Use precisely the hypotheses of'
        + ' the chosen criterion.'
    ),
    ...toImplementationTodos(
        'G-CO.C.9-prove-vertical-angles', proveVerticalAnglesBuilder, euclideanTheoremProofsImplementation,
        'Write a proof for arbitrary intersecting lines. Explain why the two vertical angles, each'
        + ' supplementary to the same adjacent angle, have equal measures.'
    ),
    ...toImplementationTodos(
        'G-CO.C.9-prove-transversal-congruences', proveTransversalCongruencesBuilder,
        euclideanTheoremProofsImplementation,
        'Give a written proof of both corresponding-angle and alternate-interior-angle equality for a'
        + ' transversal of two parallel lines. Identify the postulate, rigid motion or prior theorem used'
        + ' for the first equality.'
    ),
    ...toImplementationTodos(
        'G-CO.C.9-prove-perpendicular-bisector-locus', provePerpendicularBisectorLocusBuilder,
        euclideanTheoremProofsImplementation,
        'Explain in writing why a point on the perpendicular bisector of a nonzero segment is'
        + ' equidistant from its endpoints and why every equidistant point lies on that bisector. Address'
        + ' the midpoint separately, where the auxiliary triangles would degenerate.'
    ),
    ...toImplementationTodos(
        'G-CO.C.10-prove-triangle-angle-sum', proveTriangleAngleSumBuilder, euclideanTheoremProofsImplementation,
        'Draw a line through one vertex of an arbitrary triangle parallel to the opposite side. Explain'
        + ' in words how the angle correspondences place the three interior angles along one straight'
        + ' angle.'
    ),
    ...toImplementationTodos(
        'G-CO.C.10-prove-isosceles-base-angles', proveIsoscelesBaseAnglesBuilder,
        euclideanTheoremProofsImplementation,
        'Given two congruent sides of an arbitrary triangle, give a written argument from congruence or'
        + ' symmetry proving equality of their opposite angles.'
    ),
    ...toImplementationTodos(
        'G-CO.C.10-prove-triangle-midsegment', proveTriangleMidsegmentBuilder,
        euclideanTheoremProofsImplementation,
        'From the side-midpoint conditions, explain in writing why the midsegment is parallel to the'
        + ' third side and why it has half the length.'
    ),
    ...toImplementationTodos(
        'G-CO.C.10-prove-median-concurrency', proveMedianConcurrencyBuilder, euclideanTheoremProofsImplementation,
        'Construct a common point of two medians. Explain in writing why the third median passes'
        + ' through it. The two-to-one ratio can supply a witness.'
    ),
    ...toImplementationTodos(
        'G-CO.C.11-prove-opposite-sides', proveOppositeSidesBuilder, euclideanTheoremProofsImplementation,
        'Use the parallel sides and the common diagonal of a parallelogram. Explain which triangles are'
        + ' congruent and which corresponding sides establish each pair of equal lengths.'
    ),
    ...toImplementationTodos(
        'G-CO.C.11-prove-opposite-angles', proveOppositeAnglesBuilder, euclideanTheoremProofsImplementation,
        'Explain in writing how parallel sides and supplementary adjacent angles, or congruent'
        + ' triangles, establish equality of both opposite-angle pairs.'
    ),
    ...toImplementationTodos(
        'G-CO.C.11-prove-diagonal-bisection', proveDiagonalBisectionBuilder, euclideanTheoremProofsImplementation,
        'Use the parallels to identify congruent triangles about the intersection. Explain in words how'
        + ' the corresponding parts establish the bisection of each diagonal.'
    ),
    ...toImplementationTodos(
        'G-CO.C.11-prove-rectangle-diagonal-criterion', proveRectangleDiagonalCriterionBuilder,
        euclideanTheoremProofsImplementation,
        'Write both directions of the proof for an arbitrary parallelogram. Explain how right angles'
        + ' give equal diagonals and how congruent diagonals force right angles.'
    ),
    ...toImplementationTodos(
        'G-CO.D.12-copy-segment', copySegmentBuilder, euclideanConstructionDrawingImplementation,
        'Transfer the given length to a new segment and leave the equal-radius arcs, folds or'
        + ' construction history visible.'
    ),
    ...toImplementationTodos(
        'G-CO.D.12-copy-angle', copyAngleBuilder, euclideanConstructionDrawingImplementation,
        'Transfer the opening onto a new ray. Mark the arcs and equal chord, fold correspondences or'
        + ' equivalent software dependencies.'
    ),
    ...toImplementationTodos(
        'G-CO.D.12-construct-perpendicular', constructPerpendicularBuilder,
        euclideanConstructionDrawingImplementation,
        'Show a valid construction of a perpendicular through a prescribed point and its right angle.'
        + ' Vary on-line and external points.'
    ),
    ...toImplementationTodos(
        'G-CO.D.12-construct-parallel', constructParallelBuilder, euclideanConstructionDrawingImplementation,
        'Use the given external point and line. Show a valid sequence and name the incidence and'
        + ' parallelism of the result.'
    ),
    ...toImplementationTodos(
        'G-CO.D.12-construct-perpendicular-bisector', constructPerpendicularBisectorBuilder,
        euclideanConstructionDrawingImplementation,
        'Use equal-radius arcs or their digital equivalent to construct two points equidistant from'
        + ' the endpoints and join them. For folding, bring the endpoints together and mark the crease.'
        + ' Retain the construction trace and mark the right angle.'
    ),
    ...toImplementationTodos(
        'G-CO.D.12-bisect-segment', bisectSegmentBuilder,
        euclideanConstructionDrawingImplementation,
        'Construct the midpoint of the given segment and mark the two equal lengths. Show the'
        + ' compass arcs, software dependencies or creases that locate it.'
    ),
    ...toImplementationTodos(
        'G-CO.D.12-bisect-angle', bisectAngleBuilder,
        euclideanConstructionDrawingImplementation,
        'Construct the interior bisector of the given angle. Mark the equal angles and retain the'
        + ' arc intersections, software dependencies or fold aligning the two rays.'
    ),
    ...toImplementationTodos(
        'G-CO.D.13-inscribe-equilateral-triangle', inscribeEquilateralTriangleBuilder,
        euclideanConstructionDrawingImplementation,
        'Starting with a given circle, construct three equally spaced vertices on its circumference'
        + ' and join them in cyclic order. Show how the permitted operations determine their'
        + ' locations.'
    ),
    ...toImplementationTodos(
        'G-CO.D.13-inscribe-square', inscribeSquareBuilder,
        euclideanConstructionDrawingImplementation,
        'Starting with a given circle, construct the endpoints of perpendicular diameters, or'
        + ' equivalent exact vertices, and join them in cyclic order. Retain the construction trace.'
    ),
    ...toImplementationTodos(
        'G-CO.D.13-inscribe-regular-hexagon', inscribeRegularHexagonBuilder,
        euclideanConstructionDrawingImplementation,
        'Construct six equally spaced vertices on a given circumference, join successive vertices'
        + ' and retain the construction trace. With a compass use chords equal to the radius. On'
        + ' paper use folds to locate the vertices and crease the sides.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: ['G-CO.A.5-specify-rigid-motion-sequence', '8.G.A.2-describe-congruence-sequence'],
        reason: 'Both tasks require a reproducible rigid-motion sequence between labeled endpoints,'
            + ' including the parameters of its moves. Drawing the image of a prescribed motion and'
            + ' interpreting a supplied sequence are separate competencies.'
    }
];
