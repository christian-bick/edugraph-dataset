import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';
import {
    euclideanConstructionDrawingImplementation,
    straightedgeAndCompassMethods
} from './_highschool-euclidean-packages.ts';

const circleSimilarityProofImplementation = defineImplementationPackage({
    id: 'circle-similarity-proof',
    description: 'Use a translation and dilation to prove the similarity of any two circles.',
    generators: [
        {module: 'circle-similarity-relations', strategy: 'new'}
    ],
    views: [
        {module: 'euclidean-theorem-proof', strategy: 'reuse'}
    ]
});

const circleDiagramRelationshipsImplementation = defineImplementationPackage({
    id: 'circle-diagram-relationships',
    description: 'Identify and explain relationships among radii, chords, tangents and angles in a diagram.',
    generators: [
        {module: 'circle-theorem-relations', strategy: 'new'}
    ],
    views: [
        {module: 'circle-relationship-description', strategy: 'new'}
    ]
});

const cyclicQuadrilateralProofImplementation = defineImplementationPackage({
    id: 'cyclic-quadrilateral-proof',
    description: 'Prove that the opposite angles of a convex cyclic quadrilateral are supplementary.',
    generators: [
        {module: 'circle-theorem-relations', strategy: 'new'}
    ],
    views: [
        {module: 'euclidean-theorem-proof', strategy: 'reuse'}
    ]
});

const arcSectorRelationsImplementation = defineImplementationPackage({
    id: 'arc-sector-relations',
    description: 'Develop arc length, radian measure and sector area from similarity and proportionality.',
    generators: [
        {module: 'arc-sector-measures', strategy: 'new'}
    ],
    views: [
        {module: 'arc-similarity-explanation', strategy: 'new'},
        {module: 'radian-definition', strategy: 'new'},
        {module: 'sector-area-derivation', strategy: 'new'}
    ]
});

// G-C.A

const proveCircleSimilarityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.SimilarityRelation, Area.Translation, Area.Dilation, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const describeChordRadiusRelationshipBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ChordCenterRelation, Ability.SpatialInterpretation, Ability.TextualArticulation
    ]);

const describeCentralInscribedAnglesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.InscribedAngleTheorem, Ability.SpatialInterpretation, Ability.TextualArticulation
    ]);

const describeCentralCircumscribedAnglesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.CircumscribedAngleTheorem, Ability.SpatialInterpretation, Ability.TextualArticulation
    ]);

const describeAngleSubtendedByDiameterBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.DiameterAngleTheorem, Ability.SpatialInterpretation, Ability.TextualArticulation
    ]);

const describeRadiusTangentRelationshipBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TangentRadiusRelation, Ability.SpatialInterpretation, Ability.TextualArticulation
    ]);

const constructIncircleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TriangleIncenterTheorem, Area.LocusIntersectionConstruction, Ability.ProcedureExecution,
        Ability.VisualArticulation
    ])
    .applyLabelVariants(straightedgeAndCompassMethods);

const constructCircumcircleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TriangleCircumcenterTheorem, Area.LocusIntersectionConstruction,
        Ability.ProcedureExecution, Ability.VisualArticulation
    ])
    .applyLabelVariants(straightedgeAndCompassMethods);

const proveCyclicQuadrilateralAnglesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.CyclicQuadrilateralAngleTheorem, Area.InscribedAngleTheorem, Scope.DirectProof,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const constructTangentBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.TangentRadiusRelation, Area.DiameterAngleTheorem, Area.LocusIntersectionConstruction,
        Ability.ProcedureExecution, Ability.VisualArticulation
    ])
    .applyLabelVariants(straightedgeAndCompassMethods);

// G-C.B

const deriveArcLengthProportionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArcSectorProportionality, Area.SimilarityRelation, Area.Dilation,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

const defineRadianMeasureBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArcSectorProportionality, Scope.RadianScale, Ability.ConceptDerivation,
        Ability.TextualArticulation
    ]);

const deriveSectorAreaFormulaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArcSectorProportionality, Area.CircularSector, Area.AreaCalculation, Scope.RadianScale,
        Ability.ProcedureDerivation
    ]);

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'G-C.A.1-prove-circle-similarity', proveCircleSimilarityBuilder, circleSimilarityProofImplementation,
        'For arbitrary centers and positive radii, translate the centers together and dilate by the'
        + ' ratio of radii. Explain in words why every image lies on the second circle and why, using the'
        + ' inverse, every point on it is reached.'
    ),
    ...toImplementationTodos(
        'G-C.A.2-describe-chord-radius-relationship', describeChordRadiusRelationshipBuilder,
        circleDiagramRelationshipsImplementation,
        'Identify the perpendicular from the center to the chord. State which segments have equal'
        + ' lengths and how the chord is bisected.'
    ),
    ...toImplementationTodos(
        'G-C.A.2-describe-central-inscribed-angles', describeCentralInscribedAnglesBuilder,
        circleDiagramRelationshipsImplementation,
        'Identify the common intercepted arc and describe the half-angle relationship with the'
        + ' correctly chosen central angle, including major arcs where appropriate.'
    ),
    ...toImplementationTodos(
        'G-C.A.2-describe-central-circumscribed-angles', describeCentralCircumscribedAnglesBuilder,
        circleDiagramRelationshipsImplementation,
        'Identify both contact-point radii and tangent rays. Describe how the exterior angle and the'
        + ' minor central angle are supplementary, and relate it to an inscribed angle when both'
        + ' intercept the same minor arc.'
    ),
    ...toImplementationTodos(
        'G-C.A.2-describe-angle-subtended-by-diameter', describeAngleSubtendedByDiameterBuilder,
        circleDiagramRelationshipsImplementation,
        'Identify a diameter as the intercepted chord, locate the vertex on the circle, and state why'
        + ' the marked angle is a right angle.'
    ),
    ...toImplementationTodos(
        'G-C.A.2-describe-radius-tangent-relationship', describeRadiusTangentRelationshipBuilder,
        circleDiagramRelationshipsImplementation,
        'Identify the point of tangency and distinguish the radius ending there from other radii and'
        + ' secants. State the perpendicular relationship.'
    ),
    ...toImplementationTodos(
        'G-C.A.3-construct-incircle', constructIncircleBuilder, euclideanConstructionDrawingImplementation,
        'Construct the intersection of internal angle bisectors, drop a perpendicular to a side for'
        + ' the radius, and draw the circle tangent to every side. Retain the intermediate marks.'
    ),
    ...toImplementationTodos(
        'G-C.A.3-construct-circumcircle', constructCircumcircleBuilder, euclideanConstructionDrawingImplementation,
        'Construct perpendicular bisectors of sides, locate their intersection and draw the circle'
        + ' through all vertices. Allow the center to lie outside an obtuse triangle.'
    ),
    ...toImplementationTodos(
        'G-C.A.3-prove-cyclic-quadrilateral-angles', proveCyclicQuadrilateralAnglesBuilder,
        cyclicQuadrilateralProofImplementation,
        'Consider the two arcs intercepted by opposite interior angles of a general convex cyclic'
        + ' quadrilateral. Explain in words why together these arcs form a full turn and how their'
        + ' half-measures give supplementary angles.'
    ),
    ...toImplementationTodos(
        'G-C.A.4-construct-tangent', constructTangentBuilder, euclideanConstructionDrawingImplementation,
        'Join the exterior point to the center and construct the circle on that diameter. Intersect'
        + ' the two circles and draw a requested tangent through a contact point. Mark or justify the'
        + ' right angle to the radius. Either contact is valid.'
    ),
    ...toImplementationTodos(
        'G-C.B.5-derive-arc-length-proportion', deriveArcLengthProportionBuilder, arcSectorRelationsImplementation,
        'Hold the angle fixed, map one arc to the other by dilation and track how length and radius'
        + ' scale. Explain why the ratio of the two measurements is constant for that angle.'
    ),
    ...toImplementationTodos(
        'G-C.B.5-define-radian-measure', defineRadianMeasureBuilder, arcSectorRelationsImplementation,
        'Use arc length and radius measured in the same units. Identify their quotient as the angle in'
        + ' radians, explain radius independence and recover one radian when the two lengths are equal.'
    ),
    ...toImplementationTodos(
        'G-C.B.5-derive-sector-area-formula', deriveSectorAreaFormulaBuilder, arcSectorRelationsImplementation,
        'Relate the sector’s share of the disk to its share of a full turn. Derive A = (θ/2π)πr² ='
        + ' r²θ/2 with θ in radians. A circular sector, its defining two radii and arc must be visible.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
